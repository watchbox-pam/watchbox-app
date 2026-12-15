import { ApiHelper } from "@/src/utils/axios";
import { Movie } from "@/src/services/SwipeService";

export const ONBOARDING_MOVIE_COUNT = 15;

function isMovie(value: unknown): value is Movie {
	if (typeof value !== "object" || value === null) return false;
	const movie = value as Partial<Movie>;
	return typeof movie.id === "number" && typeof movie.title === "string";
}

/**
 * Films à swiper pendant l'onboarding (populaires, variés,
 * en priorité disponibles sur les plateformes de l'utilisateur).
 */
export async function fetchOnboardingMovies(
	count: number = ONBOARDING_MOVIE_COUNT
): Promise<Movie[]> {
	const response = await ApiHelper.get(
		`/users/me/onboarding/movies?count=${count}`
	);
	const data: unknown = response.data;
	if (!response.success || !Array.isArray(data)) return [];
	return data.filter(isMovie);
}

/**
 * Marque l'onboarding comme terminé (fini ou passé).
 */
export async function completeOnboarding(): Promise<boolean> {
	const response = await ApiHelper.post("/users/me/onboarding/complete", {});
	return response.success;
}

/**
 * Statut de l'onboarding de l'utilisateur connecté.
 * null si le serveur ne répond pas (ou ne connaît pas encore cette route).
 */
export async function getOnboardingStatus(): Promise<boolean | null> {
	const response = await ApiHelper.get("/users/me/onboarding");
	const data: unknown = response.data;
	if (!response.success || typeof data !== "object" || data === null) {
		return null;
	}
	const completed = (data as { onboarding_completed?: unknown })
		.onboarding_completed;
	return typeof completed === "boolean" ? completed : null;
}
