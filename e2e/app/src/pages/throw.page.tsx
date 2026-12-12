import { definePage } from "@pajecawav/yamf";

const BrokenComponent = () => {
	throw new Error("component-boom");
};

export default definePage({
	render: event => {
		if (event.url.searchParams.has("component")) {
			return <BrokenComponent />;
		}

		throw new Error("page-boom");
	},
});
