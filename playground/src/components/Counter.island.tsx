import type { IslandProps } from "@pajecawav/yamf";
import { useState } from "hono/jsx";

export interface CounterProps extends IslandProps {
	initialValue?: number;
	disabled?: boolean;
}

export const Counter = (props: CounterProps) => {
	const [value, setValue] = useState(props.initialValue ?? 0);

	return (
		<button
			type="button"
			class="counter"
			disabled={props.disabled}
			aria-label={
				props.disabled ? `Server-only count: ${value}` : `Increment counter (${value})`
			}
			onClick={() => setValue(value + 1)}
		>
			{value}
		</button>
	);
};
