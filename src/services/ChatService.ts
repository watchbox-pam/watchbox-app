import { ApiHelper } from "@/src/utils/axios";

/** Le LLM tourne sur un processeur en développement : on laisse le temps de répondre. */
const CHAT_TIMEOUT_MS = 45000;

export type ChatMovie = {
	id: number;
	title: string;
	poster_path: string | null;
	release_year: number | null;
	runtime: number | null;
	reasons: string[];
	media_type: "movie" | "tv";
	seasons: number | null;
};

export type ChatTurn = {
	role: "user" | "assistant";
	content: string;
};

export type ChatResult =
	| { success: true; reply: string; movies: ChatMovie[] }
	| { success: false; error: string };

function isChatMovie(value: unknown): value is ChatMovie {
	if (typeof value !== "object" || value === null) return false;
	const movie = value as Partial<ChatMovie>;
	return typeof movie.id === "number" && typeof movie.title === "string";
}

function errorMessage(status: number | undefined, detail: unknown): string {
	if (status === 429) {
		return typeof detail === "string"
			? detail
			: "Tu as atteint la limite de messages pour aujourd'hui.";
	}
	if (status === 503) {
		return "L'assistant est momentanément indisponible, réessaie dans un instant.";
	}
	return "Je n'ai pas pu répondre. Vérifie ta connexion et réessaie.";
}

/**
 * Envoie un message au chat de recommandation.
 * `history` : les derniers échanges, pour comprendre les précisions (« plutôt récent »).
 */
export const sendChatMessage = async (
	message: string,
	history: ChatTurn[] = []
): Promise<ChatResult> => {
	const response = await ApiHelper.post(
		"/chat/recommendations",
		{ message, history: history.slice(-6) },
		{ timeout: CHAT_TIMEOUT_MS }
	);
	const data: unknown = response.data;
	if (!response.success || typeof data !== "object" || data === null) {
		return {
			success: false,
			error: errorMessage(
				(response as { status?: number }).status,
				response.data
			)
		};
	}
	const { reply, movies } = data as { reply?: unknown; movies?: unknown };
	return {
		success: true,
		reply: typeof reply === "string" ? reply : "",
		movies: Array.isArray(movies)
			? movies.filter(isChatMovie).map((m) => ({
					...m,
					poster_path: m.poster_path ?? null,
					release_year: m.release_year ?? null,
					runtime: m.runtime ?? null,
					media_type: m.media_type === "tv" ? "tv" : "movie",
					seasons: typeof m.seasons === "number" ? m.seasons : null,
					reasons: Array.isArray(m.reasons)
						? m.reasons.filter((r) => typeof r === "string")
						: []
				}))
			: []
	};
};
