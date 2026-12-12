export interface Sample {
	id: number;
	name: string;
	stage: string;
}

export async function fetchSample(id: number): Promise<Sample> {
	const response = await fetch(`/api/sample?id=${id}`);
	if (!response.ok) {
		throw new Error(`Sample endpoint returned ${response.status}`);
	}
	return response.json() as Promise<Sample>;
}
