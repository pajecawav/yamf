import { expect, test } from "@playwright/test";

test.describe("definePage cache option", () => {
	test("number shorthand sets public max-age", async ({ request }) => {
		const res = await request.get("/cached");

		expect(res.ok()).toBeTruthy();
		expect(res.headers()["cache-control"]).toBe("public, max-age=120");
	});

	test("object form sets swr and private", async ({ request }) => {
		const res = await request.get("/cached-private");

		expect(res.ok()).toBeTruthy();
		expect(res.headers()["cache-control"]).toBe(
			"private, max-age=60, stale-while-revalidate=10",
		);
	});

	test("pages without the option send no cache-control", async ({ request }) => {
		const res = await request.get("/error-boundary");

		expect(res.ok()).toBeTruthy();
		expect(res.headers()["cache-control"]).toBeUndefined();
	});

	test("preserves explicit cache policies", async ({ request }) => {
		const res = await request.get("/cached?scenario=private");

		expect(res.headers()["cache-control"]).toBe("private, no-store");
	});

	test("does not apply the cache default to a response that sets a cookie", async ({
		request,
	}) => {
		const res = await request.get("/cached?scenario=cookie");

		expect(res.headers()["set-cookie"]).toContain("fixture=1");
		expect(res.headers()["cache-control"]).toBeUndefined();
	});

	test("preserves a page's configured status and omits the cache default", async ({
		request,
	}) => {
		const res = await request.get("/cached?scenario=status");

		expect(res.status()).toBe(418);
		expect(res.headers()["cache-control"]).toBeUndefined();
		expect(await res.text()).toContain('data-testid="cached"');
	});

	test("passes an explicit Response through without wrapping it", async ({ request }) => {
		const res = await request.get("/cached?scenario=response");

		expect(res.status()).toBe(202);
		expect(res.headers()["cache-control"]).toBe("no-store");
		expect(await res.text()).toBe("explicit body");
	});

	test("serves known pages for HEAD and rejects unsupported methods", async ({ request }) => {
		const head = await request.head("/cached");
		expect(head.status()).toBe(200);
		expect(head.headers()["cache-control"]).toBe("public, max-age=120");
		expect(await head.text()).toBe("");

		const post = await request.post("/cached");
		expect(post.status()).toBe(405);
		expect(post.headers().allow).toBe("GET, HEAD");
	});
});
