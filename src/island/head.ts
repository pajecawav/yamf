import { createHead } from "unhead/client";
import type { ClientUnhead } from "unhead/client";
import { attachStreamHead, type StreamingGlobal } from "unhead/stream/client";

declare global {
	interface Window {
		__unhead__?: StreamingGlobal;
		__yamfHead__?: ClientUnhead;
	}
}

/**
 * Creates the client head, drains everything the server streamed into
 * `window.__unhead__` (the handshake payload and streamed suspense patches)
 * and upgrades the stub so late patches from an open stream keep applying.
 *
 * Idempotent: it is called from the island hydration runtime (which loads
 * whenever a page contains islands) and from the `useHead` hook module —
 * whichever runs first wins.
 */
export const ensureClientHead = (): ClientUnhead => {
	if (window.__yamfHead__) {
		return window.__yamfHead__;
	}

	const head = createHead();

	if (window.__unhead__) {
		attachStreamHead(window.__unhead__, head);
	}

	window.__yamfHead__ = head;

	return head;
};
