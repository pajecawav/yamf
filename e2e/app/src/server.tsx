import { defineServerEntry } from "@pajecawav/yamf/server";

export default defineServerEntry({
	nonce: event => {
		if (!event.url.searchParams.has("csp")) {
			return;
		}

		const nonce = "e2eFixtureNonce123=";
		event.res.headers.set("content-security-policy", `script-src 'self' 'nonce-${nonce}'`);
		return nonce;
	},
	head: () => {
		return {
			titleTemplate: "%s | playground",
			seo: {
				title: "testtest",
				description: "hello world",
			},
		};
	},
});

if (import.meta.hot) {
	import.meta.hot.accept();
}
