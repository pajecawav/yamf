import { useHead, type IslandProps } from "@pajecawav/yamf";
import { useEffect, useState } from "hono/jsx";
import styles from "./Counter.module.css";

export interface CounterProps extends IslandProps {
	initialValue?: number;
	withTitle?: boolean;
}

export const Counter = (props: CounterProps) => {
	const [value, setValue] = useState(props.initialValue ?? 0);
	const [hydrated, setHydrated] = useState(false);

	useEffect(() => setHydrated(true), []);

	useHead(props.withTitle ? { title: `Counter: ${value}` } : undefined);

	return (
		<button
			class={styles.counter}
			data-hydrated={hydrated ? "" : undefined}
			onClick={() => setValue(value + 1)}
		>
			{value}
		</button>
	);
};

export default function DefaultCounter(props: CounterProps) {
	const [value, setValue] = useState(props.initialValue ?? 0);

	useHead(props.withTitle ? { title: `Counter: ${value}` } : undefined);

	return (
		<button class={styles.counter} onClick={() => setValue(value + 1)}>
			{value}
		</button>
	);
}
