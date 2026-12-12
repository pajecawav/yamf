import { definePage } from "@pajecawav/yamf";
import { DemoPage } from "~/components/DemoPage";
import { SwrDemo } from "./SwrDemo.island";

export default definePage({
	render: (_event, { head }) => {
		head.push({ title: "SWR" });
		return (
			<DemoPage
				title="SWR"
				description="This island uses the same local endpoint as TanStack Query. Switch records and the previous response stays visible while the next one loads."
			>
				<section class="specimen">
					<h2>Keep previous data</h2>
					<SwrDemo />
				</section>
			</DemoPage>
		);
	},
});
