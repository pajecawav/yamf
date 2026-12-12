import { definePage } from "@pajecawav/yamf";
import { DemoPage } from "~/components/DemoPage";
import { WouterDemo } from "./WouterDemo.island";

export default definePage({
	render: (_event, { head }) => {
		head.push({ title: "URL state" });
		return (
			<DemoPage
				title="URL state"
				description="Wouter keeps the fields in sync with the query string. Edit a value, then reload or share the URL to restore the state."
			>
				<section class="specimen">
					<h2>Search parameters</h2>
					<WouterDemo />
				</section>
			</DemoPage>
		);
	},
});
