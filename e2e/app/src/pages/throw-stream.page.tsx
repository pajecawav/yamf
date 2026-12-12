import { definePage } from "@pajecawav/yamf";

const BrokenShell = () => {
	throw new Error("shell-boom");
};

export default definePage({
	stream: true,
	render: () => <BrokenShell />,
});
