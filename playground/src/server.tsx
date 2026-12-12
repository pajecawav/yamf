import { defineServerEntry } from "@pajecawav/yamf/server";

export default defineServerEntry({
	head: () => {
		return {
			titleTemplate: "%s | yamf Playground",
			seo: {
				description: "Try streaming SSR, hydrated islands and file-based routes in yamf.",
			},
		};
	},
});

if (import.meta.hot) {
	import.meta.hot.accept();
}
