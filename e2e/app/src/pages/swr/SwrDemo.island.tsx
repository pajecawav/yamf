import useSWRImmutable from "swr/immutable";

interface SwrDemo {
	fallbackData?: unknown;
}

export const SwrDemo = ({ fallbackData }: SwrDemo) => {
	const query = useSWRImmutable(
		"user",
		async () => {
			const res = await fetch("/api/sample");
			return res.json();
		},
		{ fallbackData },
	);

	return <pre>{query.data ? JSON.stringify(query.data, null, 2) : "loading..."}</pre>;
};
