import { definePage, type StandardSchemaV1 } from "@pajecawav/yamf";
import { Arrow } from "~/components/Arrow";
import { DemoPage } from "~/components/DemoPage";

function positiveInt(key: string, fallback?: number): StandardSchemaV1<unknown, number> {
	return {
		"~standard": {
			version: 1,
			vendor: "yamf-playground",
			validate(input) {
				const value =
					input && typeof input === "object" ? Reflect.get(input, key) : undefined;
				if (value === undefined && fallback !== undefined) {
					return { value: fallback };
				}
				if (typeof value === "string" && /^\d+$/.test(value)) {
					const number = Number(value);
					if (Number.isSafeInteger(number) && number > 0) {
						return { value: number };
					}
				}
				return { issues: [{ message: `${key} must be a positive integer` }] };
			},
		},
	};
}

const examples = [
	{ href: "/request/42", status: 200, text: "Omit the query and use the default page number" },
	{ href: "/request/42?page=no", status: 400, text: "Reject an invalid query" },
	{ href: "/request/abc", status: 404, text: "Reject an invalid path parameter" },
	{ href: "/redirect", status: 302, text: "Redirect to the Islands demo" },
	{ href: "/hello", status: 200, text: "Return text from a Nitro API handler" },
	{ href: "/api/sample?id=1", status: 200, text: "Return JSON from a Nitro API handler" },
	{ href: "/error", status: 500, text: "Handle a thrown error in a Nitro route" },
	{ href: "/error/page", status: 500, text: "Handle a thrown error in a yamf page" },
	{ href: "/error/shell", status: 500, text: "Return an error before a streaming shell commits" },
];

export default definePage({
	params: positiveInt("id"),
	query: positiveInt("page", 1),
	cache: { maxAge: 60, swr: 120 },
	render: (event, { params, query, head }) => {
		head.push({ title: "Request lab" });

		return (
			<DemoPage
				title="Request lab"
				description="Follow a request through file-based routing, Standard Schema validation and the HTTP response."
			>
				<section class="specimen">
					<h2>Current request</h2>
					<dl class="request-details">
						<div>
							<dt>URL</dt>
							<dd>
								<code>
									{event.url.pathname}
									{event.url.search}
								</code>
							</dd>
						</div>
						<div>
							<dt>Validated input</dt>
							<dd>
								<code>{JSON.stringify({ id: params, page: query })}</code>
							</dd>
						</div>
						<div>
							<dt>Cache-Control</dt>
							<dd>
								<code>{event.res.headers.get("cache-control")}</code>
							</dd>
						</div>
					</dl>
					<p class="muted">
						Use the Network panel to inspect the actual response headers and redirect
						status.
					</p>
				</section>
				<section class="specimen">
					<h2>Try a response</h2>
					<ul class="response-list">
						{examples.map(example => (
							<li key={example.href}>
								<a href={example.href}>
									<code>{example.status}</code>
									<span>
										{example.text}
										<small>{example.href}</small>
									</span>
									<Arrow />
								</a>
							</li>
						))}
					</ul>
				</section>
			</DemoPage>
		);
	},
});
