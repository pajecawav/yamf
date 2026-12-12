import { definePage } from "@pajecawav/yamf";
import Calc from "~/components/Calc.island";
import { Counter } from "~/components/Counter.island";
import { DemoPage } from "~/components/DemoPage";

export default definePage({
	render: (_event, { head }) => {
		head.push({ title: "Islands" });

		return (
			<DemoPage
				title="Islands"
				description="Every counter starts as server-rendered HTML. Each island chooses when its own JavaScript should run."
			>
				<section class="specimen" aria-labelledby="modes-title">
					<h2 id="modes-title">Hydration modes</h2>
					<div class="demo-row">
						<span>
							<code>load</code>
							<small>Hydrate as soon as the runtime loads.</small>
						</span>
						<Counter initialValue={1} yamf-client="load" />
					</div>
					<div class="demo-row">
						<span>
							<code>idle</code>
							<small>Hydrate when the browser is idle.</small>
						</span>
						<Counter initialValue={2} yamf-client="idle" />
					</div>
					<details class="visibility-demo">
						<summary>
							<code>visible</code>
							<small>Open this row to bring the island into view.</small>
						</summary>
						<div class="demo-row">
							<span>Now click the counter.</span>
							<Counter initialValue={3} yamf-client="visible" />
						</div>
					</details>
					<div class="demo-row">
						<span>
							<code>skip</code>
							<small>Show the HTML without hydrating the island.</small>
						</span>
						<Counter initialValue={4} yamf-client="skip" disabled />
					</div>
				</section>
				<section class="specimen" aria-labelledby="head-title">
					<h2 id="head-title">Page title from an island</h2>
					<p>
						Change either operand and watch the browser tab update through{" "}
						<code>useHead()</code>.
					</p>
					<Calc />
				</section>
			</DemoPage>
		);
	},
});
