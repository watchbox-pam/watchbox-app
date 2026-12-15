// An episode can only be marked as watched once it has aired
export const isAired = (airDate: string | null | undefined): boolean =>
	!!airDate && airDate <= new Date().toISOString().slice(0, 10);
