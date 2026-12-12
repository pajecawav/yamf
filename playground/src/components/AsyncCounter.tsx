import { Counter, type CounterProps } from "./Counter.island";

interface AsyncCounterProps extends CounterProps {
	delay?: number;
}

export const AsyncCounter = async ({ delay = 2000, ...props }: AsyncCounterProps) => {
	await new Promise<void>(resolve => setTimeout(resolve, delay));
	return <Counter {...props} />;
};
