import { definePage, isPrerendering } from "@pajecawav/yamf";
import { Counter } from "~/components/Counter.island";
import { DemoPage } from "~/components/DemoPage";

// components inside the render tree can ask whether this render pass belongs
// to nitro's build-time prerenderer. (Calling hooks directly in the render
// function body won't do: it runs before the SSR context is mounted — there,
// read the `event` passed to render instead.)
const RenderPass = () => {
	if (isPrerendering()) {
		return (
			<p data-testid="render-pass">
				prerendered at <time>{new Date().toISOString()}</time>
			</p>
		);
	}

	return (
		<p data-testid="render-pass">
			server-rendered at <time>{new Date().toISOString()}</time>
		</p>
	);
};

export default definePage({
	render: (_event, { head }) => {
		head.push({ title: "Prerendering" });

		return (
			<DemoPage
				title="Prerendering"
				description="Nitro writes this URL to a static HTML file during the production build. Islands still hydrate when the browser opens it."
			>
				<section class="specimen">
					<h2>One build, many visits</h2>
					<RenderPass />
					<div class="demo-row">
						<span>
							Try the counter, then reload. The count resets; the build timestamp
							stays fixed.
						</span>
						<Counter initialValue={42} />
					</div>
					<p class="muted">
						In dev mode this route renders on every request, so the timestamp changes.
					</p>
				</section>
			</DemoPage>
		);
	},
});
