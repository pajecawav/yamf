import { useEffect, useRef } from "hono/jsx";
import { useHead as _useHead, useSeoMeta as _useSeoMeta } from "unhead";
import type { ClientUnhead } from "unhead/client";
import type { ActiveHeadEntry, UseSeoMetaInput } from "unhead/types";
import { useSSRContext } from "#/context/ssr";
import { ensureClientHead } from "#/island/head";
import type { YamfHead } from "#/shared/head";

if (!import.meta.env.SSR) {
	ensureClientHead();
}

/**
 * Binds an unhead entry to the calling component's lifecycle: the entry is
 * created when input is present, patched when it changes, and disposed when
 * the input is cleared or the component unmounts.
 */
const useHeadEntryLifecycle = <T,>(
	input: T | undefined,
	createEntry: (head: ClientUnhead, input: T) => ActiveHeadEntry<T>,
): void => {
	const entryRef = useRef<ActiveHeadEntry<T> | null>(null);
	const hasInput = input !== undefined;

	useEffect(() => {
		const head = window.__yamfHead__;

		if (!head || input === undefined) {
			return;
		}

		const entry = createEntry(head, input);

		entryRef.current = entry;

		return () => {
			entry.dispose();
			entryRef.current = null;
		};
		// Keep the entry while input is present; the other effect patches it.
		// oxlint-disable-next-line eslint(exhaustive-deps)
	}, [hasInput]);

	useEffect(() => {
		if (input !== undefined) {
			entryRef.current?.patch(input);
		}
	}, [input]);
};

export const useHead = (input?: YamfHead): void => {
	const { seo, ...rest } = input ?? {};

	if (import.meta.env.SSR) {
		if (input === undefined) {
			return;
		}

		const ctx = useSSRContext();

		if (ctx?.head) {
			// the custom `seo` key is yamf sugar for useSeoMeta — process it
			// instead of passing an unknown key down to unhead
			if (seo !== undefined) {
				_useSeoMeta(ctx.head, seo);
			}

			_useHead(ctx.head, rest);
		}

		return;
	}

	useHeadEntryLifecycle(seo, _useSeoMeta);
	useHeadEntryLifecycle(input === undefined ? undefined : rest, _useHead);
};

export const useSeoMeta = (input?: UseSeoMetaInput): void => {
	if (import.meta.env.SSR) {
		if (input === undefined) {
			return;
		}

		const ctx = useSSRContext();

		if (ctx?.head) {
			_useSeoMeta(ctx.head, input);
		}

		return;
	}

	useHeadEntryLifecycle(input, _useSeoMeta);
};
