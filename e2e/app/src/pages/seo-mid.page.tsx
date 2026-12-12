import { definePage, useHead } from "@pajecawav/yamf";
import { Counter } from "~/components/Counter.island";
import { ToggleHead } from "./ToggleHead.island";

const WithSeo = () => {
	useHead({
		title: "SEO mid",
		seo: {
			description: "mid-render seo",
		},
	});

	return <p data-testid="seo-mid">seo</p>;
};

export default definePage({
	render: event => {
		return (
			<>
				<WithSeo />
				{event.url.searchParams.has("island") && (
					<>
						<script
							dangerouslySetInnerHTML={{
								__html: `document.querySelector('meta[name="theme-color"]').content = '#18181b';`,
							}}
						/>
						<Counter initialValue={7} withTitle />
					</>
				)}
				{event.url.searchParams.has("toggle") && <ToggleHead />}
			</>
		);
	},
});
