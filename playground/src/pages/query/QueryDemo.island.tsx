import { QueryClient, useQuery } from "@tanstack/react-query";
import { useState } from "hono/jsx";
import { SampleResult } from "~/components/SampleResult";
import { fetchSample } from "~/samples";

const queryClient = new QueryClient();

export const QueryDemo = () => {
	const [id, setId] = useState(1);
	const query = useQuery(
		{ queryKey: ["sample", id], queryFn: () => fetchSample(id), staleTime: 30_000 },
		queryClient,
	);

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
			<SampleResult data={query.data} loading={query.isPending} error={query.isError} />
		</>
	);
};
