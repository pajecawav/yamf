import type { PropsWithChildren } from "hono/jsx";

export function DemoPage({
	title,
	description,
	children,
}: PropsWithChildren<{ title: string; description: string }>) {
	return (
		<>
			<header class="page-intro">
				<h1>{title}</h1>
				<p>{description}</p>
			</header>
			{children}
		</>
	);
}
