import { definePage, safeAsync } from "@pajecawav/yamf";
import { Suspense } from "hono/jsx";
import { AsyncCounter } from "~/components/AsyncCounter";
import { Counter } from "~/components/Counter.island";
import { DemoPage } from "~/components/DemoPage";

const FailedChunk = safeAsync(
	async () => {
		await new Promise<void>(resolve => setTimeout(resolve, 2200));
		throw new Error("Intentional Playground chunk failure");
	},
	() => (
		<span class="chunk-error" role="status">
			Chunk recovered
		</span>
	),
);

export default definePage({
	stream: true,
	render: (event, { head }) => {
		head.push({ title: "Streaming SSR" });
		const fail = event.url.searchParams.get("fail") === "1";

		return (
			<DemoPage
				title="Streaming SSR"
				description="The server sends the page in parts. Try each counter as it appears."
			>
				<ol class="stream-trace" aria-label="HTML response with simulated delays">
					<li>
						<div class="stream-label">
							<code>0 ms</code>
							<span>Initial HTML</span>
						</div>
						<Counter initialValue={1} />
					</li>
					<li>
						<div class="stream-label">
							<code>900 ms</code>
							<span>First boundary</span>
						</div>
						<Suspense fallback={<span class="chunk-pending">Waiting…</span>}>
							<AsyncCounter initialValue={4} delay={900} />
						</Suspense>
					</li>
					<li>
						<div class="stream-label">
							<code>2.2 s</code>
							<span>Second boundary</span>
						</div>
						<Suspense fallback={<span class="chunk-pending">Waiting…</span>}>
							{fail ? (
								<FailedChunk />
							) : (
								<AsyncCounter initialValue={7} delay={2200} />
							)}
						</Suspense>
					</li>
				</ol>
				<div class="stream-actions">
					<a href="/">Replay stream</a>
					<a href={fail ? "/" : "/?fail=1"}>
						{fail ? "Restore stream" : "Simulate a chunk error"}
					</a>
				</div>
			</DemoPage>
		);
	},
});
