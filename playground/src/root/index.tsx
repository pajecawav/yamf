import { useEvent } from "@pajecawav/yamf";
import type { PropsWithChildren } from "hono/jsx";
import { demos } from "~/demos";
import "./index.css";

export default function Root({ children }: PropsWithChildren) {
	const pathname = useEvent().url.pathname.replace(/\/$/, "") || "/";

	return (
		<div class="site">
			<a class="skip-link" href="#content">
				Skip to content
			</a>
			<header class="site-header">
				<div class="header-inner">
					<a class="brand" href="/">
						<strong>yamf</strong>
						<span class="brand-separator" aria-hidden="true">
							/
						</span>
						<span class="brand-label">Playground</span>
					</a>
					<a class="source-link" href="https://github.com/pajecawav/yamf">
						GitHub
					</a>
				</div>
			</header>
			<div class="frame workspace">
				<nav class="demo-nav" aria-label="Demos">
					<ul>
						{demos.map(demo => {
							const route = demo.href.split("?")[0]?.replace(/\/$/, "") || "/";
							const current =
								pathname === route ||
								(route.startsWith("/request/") && pathname.startsWith("/request/"));
							return (
								<li key={demo.href}>
									<a href={demo.href} aria-current={current ? "page" : undefined}>
										{demo.name}
									</a>
								</li>
							);
						})}
					</ul>
				</nav>
				<main id="content" class="main-content" tabindex={-1}>
					{children}
				</main>
			</div>
		</div>
	);
}
