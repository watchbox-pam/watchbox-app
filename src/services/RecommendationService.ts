import { ApiHelper } from "@/src/utils/axios";

export const fetchRecommendations = async (
	emotion: string,
	options?: { limit?: number; excludeIds?: number[] },
	mediaType: "movie" | "tv" = "movie"
) => {
	try {
		const params = new URLSearchParams();

		if (options?.limit !== undefined) {
			params.set("limit", String(options.limit));
		}
		if (options?.excludeIds?.length) {
			params.set("exclude_ids", options.excludeIds.join(","));
		}

		const suffix = params.toString() ? `?${params.toString()}` : "";
		const response = await ApiHelper.get(
			`/recommendations/${mediaType === "tv" ? "series/" : ""}recommended/${emotion}${suffix}`
		);
		return response;
	} catch {
		return {
			success: false,
			data: "Impossible de charger les recommandations."
		};
	}
};

export type RecommendedMovie = {
	id: number;
	title: string;
	poster_path: string | null;
};

function isRecommendedMovie(value: unknown): value is RecommendedMovie {
	if (typeof value !== "object" || value === null) return false;
	const movie = value as Partial<RecommendedMovie>;
	return typeof movie.id === "number" && typeof movie.title === "string";
}

/**
 * Recommandations personnalisées de la home (sans émotion).
 * Liste vide si l'utilisateur n'a pas encore assez d'historique ou en cas d'erreur.
 */
export const fetchHomeRecommendations = async (
	limit: number = 20
): Promise<RecommendedMovie[]> => {
	const response = await ApiHelper.get(
		`/recommendations/home?limit=${limit}`
	);
	const data: unknown = response.data;
	if (!response.success || !Array.isArray(data)) return [];
	return data.filter(isRecommendedMovie);
};

export type BecauseYouLiked = {
	anchorTitle: string | null;
	movies: RecommendedMovie[];
};

/**
 * Films proches d'un film que l'utilisateur a aimé récemment.
 */
export const fetchBecauseYouLiked = async (
	limit: number = 20
): Promise<BecauseYouLiked> => {
	const response = await ApiHelper.get(
		`/recommendations/because-you-liked?limit=${limit}`
	);
	const data: unknown = response.data;
	if (!response.success || typeof data !== "object" || data === null) {
		return { anchorTitle: null, movies: [] };
	}
	const { anchor, movies } = data as { anchor?: unknown; movies?: unknown };
	const anchorTitle =
		typeof anchor === "object" &&
		anchor !== null &&
		typeof (anchor as { title?: unknown }).title === "string"
			? (anchor as { title: string }).title
			: null;
	return {
		anchorTitle,
		movies:
			anchorTitle && Array.isArray(movies)
				? movies.filter(isRecommendedMovie)
				: []
	};
};

export type HomeTheme = {
	kind: string; // actor | director | genre | new
	title: string;
	subtitle: string | null;
	movies: RecommendedMovie[];
};

/**
 * Carrousels thématiques de la home : « Avec … », « Réalisé par … », un genre, les nouveautés.
 * Liste vide en cas d'erreur (la home reste utilisable sans eux).
 */
// Carrousels thématiques de l'accueil : films (themes) ou séries (series-themes)
export const fetchHomeThemes = async (
	limit: number = 15,
	mediaType: "movie" | "tv" = "movie"
): Promise<HomeTheme[]> => {
	const path = mediaType === "tv" ? "series-themes" : "themes";
	const response = await ApiHelper.get(
		`/recommendations/home/${path}?limit=${limit}`
	);
	const data: unknown = response.data;
	if (!response.success || !Array.isArray(data)) return [];
	return data
		.filter(
			(t): t is HomeTheme =>
				typeof t === "object" &&
				t !== null &&
				typeof (t as HomeTheme).title === "string" &&
				Array.isArray((t as HomeTheme).movies)
		)
		.map((t) => ({
			kind: String(t.kind),
			title: t.title,
			subtitle: typeof t.subtitle === "string" ? t.subtitle : null,
			movies: t.movies.filter(isRecommendedMovie)
		}));
};
