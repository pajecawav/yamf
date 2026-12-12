import { defineHandler } from "nitro";
import type { Sample } from "~/samples";

const samples = new Map<number, Sample>([
	[1, { id: 1, name: "HTML shell", stage: "Server render" }],
	[2, { id: 2, name: "Counter", stage: "Island hydration" }],
]);

export default defineHandler(async event => {
	const id = Number(event.url.searchParams.get("id") ?? "1");
	const sample = samples.get(id);
	if (!sample) {
		return Response.json({ error: "Sample not found" }, { status: 404 });
	}

	await new Promise<void>(resolve => setTimeout(resolve, 750));
	return Response.json(sample);
});
