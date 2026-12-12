import { expect, test, type APIRequestContext } from "@playwright/test";

const ssrTitle = async (request: APIRequestContext, path: string) => {
	const res = await request.get(path);
	const html = await res.text();
	return html.match(/<title>(.*)<\/title>/)?.[1];
};

test.describe("head & metadata", () => {
	test("includes synchronous component head entries in the streaming shell", async ({
		request,
	}) => {
		expect(await ssrTitle(request, "/")).toBe("Counter: 7 | playground");
	});

	test("titleTemplate appends | playground to all titles", async ({ request }) => {
		for (const path of ["/", "/wouter", "/query", "/swr"]) {
			expect(await ssrTitle(request, path)).toMatch(/\| playground$/);
		}
	});

	test("useSeoMeta sets meta description", async ({ page }) => {
		await page.goto("", { waitUntil: "domcontentloaded" });
		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			"content",
			"hello world",
		);
	});

	test("seo key in mid-render useHead is processed", async ({ page }) => {
		await page.goto("/seo-mid", { waitUntil: "domcontentloaded" });

		await expect(page.locator('meta[name="description"]')).toHaveAttribute(
			"content",
			"mid-render seo",
		);
		await expect(page).toHaveTitle("SEO mid | playground");
	});

	test("bodyAttrs — home page has body class", async ({ page }) => {
		await page.goto("", { waitUntil: "domcontentloaded" });
		await expect(page.locator("body")).toHaveClass(/tteesstt/);
	});

	test("head includes stylesheet links", async ({ page }) => {
		await page.goto("", { waitUntil: "domcontentloaded" });
		expect(await page.locator('link[rel="stylesheet"]').count()).toBeGreaterThanOrEqual(1);
	});

	test("head includes client entry script", async ({ page }) => {
		await page.goto("", { waitUntil: "domcontentloaded" });
		await expect(page.locator('head script[type="module"]')).toHaveCount(1);
	});

	test("page-specific title overrides server entry default", async ({ request }) => {
		expect(await ssrTitle(request, "/seo-mid")).toBe("SEO mid | playground");
		expect(await ssrTitle(request, "/wouter")).toBe("testtest | playground");
	});

	test("head tags are inside <head>", async ({ page }) => {
		await page.goto("", { waitUntil: "domcontentloaded" });
		expect(await page.locator("head title").count()).toBeGreaterThan(0);
		expect(await page.locator('head meta[name="description"]').count()).toBeGreaterThan(0);
	});
});

test.describe("head handshake (client-side)", () => {
	test("client-side title updates keep titleTemplate", async ({ page }) => {
		await page.goto("", { waitUntil: "networkidle" });

		await page.locator("yamf-island button").last().click();
		await expect(page).toHaveTitle("Counter: 8 | playground");
	});

	test("streamed head patches are applied on the client", async ({ page }) => {
		await page.goto("/head-stream", { waitUntil: "networkidle" });

		// the async island pushes its title via a streamed patch script after
		// the shell; the client head must drain the patch queue and apply it
		await expect(page).toHaveTitle("Counter: 30 | playground");
		await expect(page.locator('head meta[name="fixture-stream"]')).toHaveAttribute(
			"content",
			"server boundary resolved",
		);
	});

	test("buffered pages preserve registered head entries and script-owned tags", async ({
		page,
	}) => {
		await page.goto("/seo-mid?island");
		const button = page.locator("yamf-island button");
		await expect(button).toHaveAttribute("data-hydrated", "");
		await button.click();

		await expect(page).toHaveTitle("Counter: 8 | playground");
		await expect(page.locator('head meta[name="description"]')).toHaveAttribute(
			"content",
			"mid-render seo",
		);
		await expect(page.locator('head meta[name="theme-color"]')).toHaveAttribute(
			"content",
			"#18181b",
		);
	});

	test("optional island SEO metadata is added and removed with its input", async ({ page }) => {
		await page.goto("/seo-mid?toggle", { waitUntil: "networkidle" });
		const toggle = page.getByRole("button", { name: "Toggle island metadata" });
		const description = page.locator('head meta[name="description"]');

		await expect(description).toHaveAttribute("content", "mid-render seo");
		await toggle.click();
		await expect(description).toHaveAttribute("content", "island seo");
		await toggle.click();
		await expect(description).toHaveAttribute("content", "mid-render seo");
	});

	test("streamed head and Suspense updates work under a nonce CSP", async ({ page }) => {
		const res = await page.goto("/head-stream?csp");
		expect(res?.headers()["content-security-policy"]).toContain("'nonce-e2eFixtureNonce123='");
		await expect(page.getByTestId("server-metadata")).toBeVisible();
		await expect(page.locator('head meta[name="fixture-stream"]')).toHaveAttribute(
			"content",
			"server boundary resolved",
		);
	});

	test("useHead does not accumulate entries on re-renders", async ({ page }) => {
		await page.goto("", { waitUntil: "networkidle" });

		const last = page.locator("yamf-island button").last();
		await last.click();
		await expect(page).toHaveTitle("Counter: 8 | playground");

		const count = () => page.evaluate(() => window.__yamfHead__?.entries.size ?? -1);

		const initial = await count();

		for (let i = 0; i < 10; i++) {
			await last.click();
		}

		const after = await count();

		// the count includes server-side handshake entries; what must not
		// happen is growth: re-renders patch the island's entry in place
		// instead of pushing a new one on every render
		expect(after).toBe(initial);
	});
});
