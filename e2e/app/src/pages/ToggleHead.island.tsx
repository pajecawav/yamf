import { useHead } from "@pajecawav/yamf";
import { useState } from "hono/jsx";

export const ToggleHead = () => {
	const [enabled, setEnabled] = useState(false);

	useHead(enabled ? { seo: { description: "island seo" } } : undefined);

	return <button onClick={() => setEnabled(!enabled)}>Toggle island metadata</button>;
};
