import yamf from "@pajecawav/yamf/vite";
import { defineConfig } from "vite";

export default defineConfig({
	optimizeDeps: {
		// Islands are imported after the first page loads. Don't invalidate
		// in-flight module requests when Vite encounters one for the first time.
		noDiscovery: true,
		exclude: ["@pajecawav/yamf"],
		include: ["hono/jsx", "hono/jsx/jsx-dev-runtime"],
	},
	plugins: [
		yamf({
			nitro: {
				errorHandler: "./src/error.ts",
				// fetched through the production SSR path during `vite build` and
				// written to .output/public as static files; routes that are not
				// listed keep server rendering
				prerender: {
					routes: ["/prerendered"],
				},
			},
		}),
	],
	build: {
		sourcemap: true,
	},
	resolve: {
		tsconfigPaths: true,
	},
});
