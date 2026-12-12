import { useHead } from "@pajecawav/yamf";
import { useState } from "hono/jsx";

export default function Calc() {
	const [a, setA] = useState("2");
	const [b, setB] = useState("7");

	const result = Number(a) * Number(b);
	useHead({ title: `${a || "0"} × ${b || "0"} = ${result}` });

	return (
		<div class="equation">
			<label>
				First number
				<input
					type="number"
					value={a}
					onInput={e => setA((e.target as HTMLInputElement).value)}
				/>
			</label>
			<span aria-hidden="true">×</span>
			<label>
				Second number
				<input
					type="number"
					value={b}
					onInput={e => setB((e.target as HTMLInputElement).value)}
				/>
			</label>
			<span aria-hidden="true">=</span>
			<output aria-label="Product">{result}</output>
		</div>
	);
}
