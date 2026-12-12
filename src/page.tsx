import type { StandardSchemaV1 } from "@standard-schema/spec";
import { Fragment, type Child } from "hono/jsx";
import { renderToReadableStream, StreamingContext } from "hono/jsx/streaming";
import { HtmlEscapedCallbackPhase, resolveCallback } from "hono/utils/html";
import type { EventHandlerResponse, H3Event } from "nitro/h3";
import { HTTPError, HTTPResponse, withServerTiming } from "nitro/h3";
import { useSeoMeta } from "unhead";
import type { Unhead } from "unhead/server";
import { transformHtmlTemplate } from "unhead/server";
import {
	createBootstrapScript,
	createStreamableHead,
	renderSSRHeadSuspenseChunk,
	wrapStream,
} from "unhead/stream/server";
import type { ResolvableLink, UseSeoMetaInput } from "unhead/types";
import { Root as RootComponent } from "virtual:yamf:root";
import { template } from "virtual:yamf:template";
import { Router } from "wouter";
import { SSRContext } from "./context/ssr";
import { awaitFirstChunk } from "./server/render-stream";
import type { ImportAssetsResult } from "./shared/assets";
import { YamfHead } from "./shared/head";

export type PageHandler = (
	event: H3Event,
	params: {
		assets: ImportAssetsResult;
		head?: YamfHead;
		nonce?: string;
	},
) => EventHandlerResponse;

export type PageRenderer<P = unknown, Q = unknown> = (
	event: H3Event,
	params: {
		head: Unhead;
		seoHead: (input: UseSeoMetaInput) => void;
		params: P;
		query: Q;
	},
) => Response | HTTPResponse | Child | Promise<Child | Response | HTTPResponse>;

export interface PageCacheOptions {
	maxAge: number;
	swr?: number;
	private?: boolean;
}

interface DefinePageOptions<P = unknown, Q = unknown> {
	render: PageRenderer<P, Q>;
	stream?: boolean;
	/**
	 * Cache-Control for the page response. `60` is shorthand for
	 * `{ maxAge: 60 }` → `Cache-Control: public, max-age=60`; the object form
	 * adds `stale-while-revalidate` and `private`.
	 */
	cache?: number | PageCacheOptions;
	/**
	 * Standard-schema validator (zod, valibot, arktype, …) for the route
	 * params. On failure the page throws HTTPError 404 before render; the
	 * validated, typed output is passed to render as `params`.
	 */
	params?: StandardSchemaV1<unknown, P>;
	/**
	 * Standard-schema validator for the search params. On failure the page
	 * throws HTTPError 400 before render; the validated, typed output is
	 * passed to render as `query`. Repeated keys collapse to the last value.
	 */
	query?: StandardSchemaV1<unknown, Q>;
}

const cacheControlValue = (cache: number | PageCacheOptions): string => {
	const options = typeof cache === "number" ? { maxAge: cache } : cache;

	const parts = [options.private ? "private" : "public", `max-age=${options.maxAge}`];

	if (options.swr !== undefined) {
		parts.push(`stale-while-revalidate=${options.swr}`);
	}

	return parts.join(", ");
};

const headPayloadScript = (head: Unhead, nonce?: string): string => {
	// Use Unhead's serializer so safe entries are filtered before replay. It
	// consumes the entries, so restore them for the upcoming shell render.
	const entries = new Map(head.entries);
	try {
		const patch = renderSSRHeadSuspenseChunk(head);
		return patch ? `<script${nonce ? ` nonce="${nonce}"` : ""}>${patch}</script>` : "";
	} finally {
		for (const [id, entry] of entries) {
			head.entries.set(id, entry);
		}
	}
};

// injected at the start of <body>: unhead rebuilds the html/head tags and
// appends its head tags (including the stream bootstrap shim) inside <head>,
// so the payload must come after them for window.__unhead__ to exist
const injectHeadPayload = (template: string, script: string): string => {
	if (!script) {
		return template;
	}

	if (/<body\b[^>]*>/i.test(template)) {
		return template.replace(/<body\b[^>]*>/i, match => `${match}${script}`);
	}

	return template.replace(/<\/head>/i, match => `${match}${script}`);
};

const validateWithSchema = async <T,>(
	schema: StandardSchemaV1<unknown, T> | undefined,
	value: unknown,
	status: 400 | 404,
	what: string,
): Promise<T> => {
	if (!schema) {
		return value as T;
	}

	const result = await schema["~standard"].validate(value);

	if (result.issues) {
		throw new HTTPError(`Invalid ${what}`, {
			status,
			cause: new Error(result.issues.map(issue => issue.message).join("; ")),
		});
	}

	return result.value;
};

export const definePage = <P = unknown, Q = unknown>(
	options: DefinePageOptions<P, Q>,
): PageHandler => {
	return async (event, { assets, head: headInit, nonce }) => {
		if (nonce && !/^[\w+/-]+=*$/.test(nonce)) {
			throw new Error("[yamf] Invalid CSP nonce");
		}

		const params = await validateWithSchema(
			options.params,
			event.context.params,
			404,
			"path params",
		);

		const query = await validateWithSchema(
			options.query,
			Object.fromEntries(event.url.searchParams),
			400,
			"query params",
		);

		const { head } = createStreamableHead({ init: [headInit], nonce });
		const seoHead = (input?: UseSeoMetaInput) => useSeoMeta(head, input);
		seoHead(headInit?.seo);

		head.push({
			link: [
				...assets.js.map((attrs): ResolvableLink => ({ rel: "modulepreload", ...attrs })),
				...assets.css.map((attrs): ResolvableLink => ({ rel: "stylesheet", ...attrs })),
			],
			script: [{ type: "module", src: assets.entry }],
		});

		const content = await options.render(event, { head, seoHead, params, query });

		if (content instanceof Response || content instanceof HTTPResponse) {
			return content;
		}

		const Root = RootComponent ?? Fragment;

		const App = async () => (
			<StreamingContext value={nonce ? { scriptNonce: nonce } : null}>
				<SSRContext value={{ head, event }}>
					<Router ssrPath={event.url.pathname} ssrSearch={event.url.search}>
						<Root>{content}</Root>
					</Router>
				</SSRContext>
			</StreamingContext>
		);

		const htmlResponse = (body: string | ReadableStream<Uint8Array>) => {
			const status = event.res.status ?? 200;
			const headers = new Headers({ "content-type": "text/html; charset=utf-8" });
			const prepared = event.res.headers;
			if (
				options.cache !== undefined &&
				status === 200 &&
				!prepared.has("cache-control") &&
				!prepared.has("set-cookie")
			) {
				headers.set("cache-control", cacheControlValue(options.cache));
			}

			// H3 drops bodies for HEAD and bodyless statuses. Cancel the stream
			// ourselves in those cases so it doesn't sit unread behind the response.
			if (
				body instanceof ReadableStream &&
				(event.req.method === "HEAD" || status < 200 || [204, 205, 304].includes(status))
			) {
				void body.cancel().catch(() => undefined);
				return new HTTPResponse(null, { headers });
			}

			return new HTTPResponse(body, { headers });
		};

		if (!options.stream) {
			return withServerTiming(event, "#render", async () => {
				const html = await resolveCallback(
					<App />,
					HtmlEscapedCallbackPhase.Stringify,
					false,
					{},
				);
				// Template markup can be owned by app scripts. Snapshot only
				// registered head entries before the template is merged in.
				const script = headPayloadScript(head, nonce);
				const document = transformHtmlTemplate(
					head,
					template.replace("<!--ssr-outlet-->", () => html),
				);
				return htmlResponse(
					injectHeadPayload(
						document,
						script && createBootstrapScript(undefined, nonce) + script,
					),
				);
			});
		}

		const jsx = renderToReadableStream(<App />, error => {
			throw error;
		});

		// Wait for both the JSX and the HTML template before committing headers.
		const body = await awaitFirstChunk(jsx);
		try {
			const document = injectHeadPayload(template, headPayloadScript(head, nonce));
			const stream = await awaitFirstChunk(wrapStream(head, body, document));
			return htmlResponse(stream);
		} catch (error) {
			void body.cancel(error).catch(() => undefined);
			throw error;
		}
	};
};
