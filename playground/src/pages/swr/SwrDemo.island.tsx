import { useState } from "hono/jsx";
import useSWR from "swr";
import { SampleResult } from "~/components/SampleResult";
import { fetchSample } from "~/samples";

export const SwrDemo = () => {
	const [id, setId] = useState(1);
	const query = useSWR(["sample", id], () => fetchSample(id), {
		revalidateOnFocus: false,
		keepPreviousData: true,
	});

	return (
		<>
			<div class="demo-toolbar">
				<span>
					Selected sample: <strong>{id}</strong>
				</span>
				<button type="button" class="button" onClick={() => setId(id === 1 ? 2 : 1)}>
					Switch sample
				</button>
			</div>
			<SampleResult
				data={query.data}
				loading={query.isValidating || !query.data}
				error={Boolean(query.error)}
			/>
		</>
	);
};
