import { definePage, useHead } from "@pajecawav/yamf";
import { Suspense } from "hono/jsx";
import { AsyncCounter } from "~/components/AsyncCounter";

const DelayedMetadata = async () => {
	await new Promise(resolve => setTimeout(resolve, 200));
	return <ServerMetadata />;
};

const ServerMetadata = () => {
	useHead({ meta: [{ name: "fixture-stream", content: "server boundary resolved" }] });
	return <p data-testid="server-metadata">Server metadata ready</p>;
};

export default definePage({
	stream: true,
	render: () => {
		return (
			<Suspense fallback={<span data-testid="loading">Loading...</span>}>
				<AsyncCounter initialValue={30} delay={200} withTitle />
				<DelayedMetadata />
			</Suspense>
		);
	},
});
