import type { Event } from "hono/jsx";
import { useSearchParams } from "wouter";

export const WouterDemo = () => {
	const [searchParams, setSearchParams] = useSearchParams();

	const q = searchParams.get("q") ?? "";
	const v = searchParams.get("v") ?? "";

	const onChange = (e: Event) => {
		const target = e.target as HTMLInputElement;

		setSearchParams(prev => {
			const next = new URLSearchParams(prev);
			if (target.value) {
				next.set(target.name, target.value);
			} else {
				next.delete(target.name);
			}
			return next;
		});
	};

	return (
		<div class="form-grid">
			<label>
				Search{" "}
				<input name="q" type="text" value={q} onInput={onChange} placeholder="Try yamf" />
			</label>
			<label>
				Page{" "}
				<input
					name="v"
					type="number"
					value={v}
					min={1}
					onInput={onChange}
					placeholder="1"
				/>
			</label>
			<p class="url-state">
				<code>{searchParams.size ? `?${searchParams}` : "(no parameters)"}</code>
			</p>
		</div>
	);
};
