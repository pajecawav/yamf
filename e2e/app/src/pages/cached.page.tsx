import { definePage } from "@pajecawav/yamf";

export default definePage({
	cache: 120,
	render: event => {
		switch (event.url.searchParams.get("scenario")) {
			case "private":
				event.res.headers.set("cache-control", "private, no-store");
				break;
			case "cookie":
				event.res.headers.append("set-cookie", "fixture=1; Path=/");
				break;
			case "status":
				event.res.status = 418;
				break;
			case "response":
				return new Response("explicit body", {
					status: 202,
					headers: { "cache-control": "no-store" },
				});
		}

		return <p data-testid="cached">cached</p>;
	},
});
