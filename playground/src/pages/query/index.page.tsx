import { definePage } from "@pajecawav/yamf";
import { DemoPage } from "~/components/DemoPage";
import { QueryDemo } from "./QueryDemo.island";

export default definePage({
	render: (_event, { head }) => {
		head.push({ title: "TanStack Query" });
		return (
			<DemoPage
				title="TanStack Query"
				description="Fetch a record from Nitro’s local JSON endpoint. Switch away and back within 30 seconds to see a fresh cache entry load immediately."
			>
				<section class="specimen">
					<h2>Query cache</h2>
					<QueryDemo />
				</section>
			</DemoPage>
		);
	},
});
