/**
 * Wait for a stream to produce its first chunk before returning it to the
 * caller. Errors at this point can still be handled as normal HTTP errors.
 */
export async function awaitFirstChunk<T>(source: ReadableStream<T>): Promise<ReadableStream<T>> {
	const reader = source.getReader();
	const first = await reader.read().catch((error: unknown) => {
		reader.releaseLock();
		throw error;
	});
	let cancelled = false;

	return new ReadableStream<T>(
		{
			start(controller) {
				if (first.done) {
					reader.releaseLock();
					controller.close();
				} else {
					controller.enqueue(first.value);
				}
			},
			async pull(controller) {
				const next = await reader.read().catch((error: unknown) => {
					if (!cancelled) {
						reader.releaseLock();
					}
					throw error;
				});
				if (cancelled) {
					return;
				}
				if (next.done) {
					reader.releaseLock();
					controller.close();
				} else {
					controller.enqueue(next.value);
				}
			},
			async cancel(reason: unknown) {
				cancelled = true;
				try {
					await reader.cancel(reason);
				} finally {
					reader.releaseLock();
				}
			},
		},
		{ highWaterMark: 0 },
	);
}
