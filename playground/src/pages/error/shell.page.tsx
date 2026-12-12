import { definePage } from "@pajecawav/yamf";

function BrokenShell(): never {
	throw new Error("Intentional Playground shell failure");
}

export default definePage({
	stream: true,
	render: () => <BrokenShell />,
});
