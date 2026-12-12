import type { Sample } from "~/samples";

export function SampleResult({
	data,
	loading,
	error,
}: {
	data?: Sample;
	loading: boolean;
	error: boolean;
}) {
	return (
		<div class="sample-result" role="status" aria-atomic="true">
			{data && <pre>{JSON.stringify(data, null, 2)}</pre>}
			{error ? (
				<p>Couldn’t load the sample. Select the other record and try again.</p>
			) : loading ? (
				<p>
					Loading from <code>/api/sample</code>…
				</p>
			) : (
				<p>Sample {data?.id} is ready.</p>
			)}
		</div>
	);
}
