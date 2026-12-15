import { ApiHelper } from "@/src/utils/axios";
import Review from "@/src/models/Review";

// Ce qu'on note / commente : un film, ou une série (saison et épisode optionnels)
export type ReviewTarget =
	| { kind: "movie"; id: number }
	| { kind: "tv"; id: number; season?: number; episode?: number };

// Champs du corps de requête qui désignent la cible
const targetFields = (target: ReviewTarget) =>
	target.kind === "movie"
		? { movieId: target.id, tvId: null }
		: {
				movieId: null,
				tvId: target.id,
				seasonNumber: target.season ?? null,
				episodeNumber: target.episode ?? null
			};

// Chemin de lecture des commentaires de la cible (suffix : "" ou "/me")
const targetPath = (target: ReviewTarget, suffix = "") => {
	if (target.kind === "movie") return `/reviews/movie/${target.id}${suffix}`;
	const params = new URLSearchParams();
	if (target.season != null) params.append("season", String(target.season));
	if (target.episode != null)
		params.append("episode", String(target.episode));
	const query = params.toString();
	return `/reviews/tv/${target.id}${suffix}${query ? `?${query}` : ""}`;
};

export const createReview = async (
	review: Review,
	target: ReviewTarget = { kind: "movie", id: parseInt(review.mediaId) }
) => {
	try {
		const response = await ApiHelper.post("/reviews", {
			id: "",
			rating: review.rating,
			comment: review.comment,
			isSpoiler: review.isSpoiler,
			...targetFields(target),
			tvEpisodeId: null,
			userId: review.userId,
			createdAt: Date.now(),
			user: { username: "", picture: "" },
			parentId: review.parentId ?? null
		});
		if (response.success) return { success: true, message: response.data };
		return { success: false, message: response.data };
	} catch (error: any) {
		return {
			success: false,
			message:
				error.response?.data?.detail ?? error.message ?? "Unknown error"
		};
	}
};

export const getReviews = async (target: ReviewTarget) => {
	try {
		const response = await ApiHelper.get(targetPath(target));
		if (response.success) return { data: response.data, success: true };
		return { data: [], success: false };
	} catch (error: any) {
		return { data: [], success: false };
	}
};

export const getReviewsByMedia = (mediaId: number) =>
	getReviews({ kind: "movie", id: mediaId });

// Like / unlike un commentaire. Renvoie le nouvel état et le nombre total de likes.
export const toggleReviewLike = async (
	reviewId: number
): Promise<
	{ success: true; liked: boolean; likes: number } | { success: false }
> => {
	try {
		const response = await ApiHelper.post(`/reviews/${reviewId}/like`, {});
		const data = response.data;
		// Garde sur le format attendu ({ liked: bool, likes: int }) pour ne jamais afficher undefined
		if (
			response.success &&
			typeof data?.liked === "boolean" &&
			typeof data?.likes === "number"
		) {
			return { success: true, liked: data.liked, likes: data.likes };
		}
		return { success: false };
	} catch {
		return { success: false };
	}
};

// Supprime un commentaire de l'utilisateur connecté (ses réponses partent avec lui)
export const deleteReview = async (reviewId: number): Promise<boolean> => {
	try {
		const response = await ApiHelper.delete(`/reviews/${reviewId}`);
		return response.success;
	} catch {
		return false;
	}
};

// Note (sur 10) que l'utilisateur connecté a donnée à la cible, ou null
export const getMyRating = async (
	target: ReviewTarget
): Promise<number | null> => {
	try {
		const response = await ApiHelper.get(targetPath(target, "/me"));
		const rating = response.success ? response.data?.rating : null;
		return typeof rating === "number" ? rating : null;
	} catch {
		return null;
	}
};

// Modifie le texte (et l'avertissement spoiler) d'un commentaire de l'utilisateur connecté
export const updateReview = async (
	reviewId: number,
	comment: string,
	isSpoiler: boolean
): Promise<boolean> => {
	try {
		const response = await ApiHelper.patch(`/reviews/${reviewId}`, {
			comment,
			isSpoiler
		});
		return response.success;
	} catch {
		return false;
	}
};

// Motifs de signalement, identiques à ceux acceptés par le backend
export type ReportReason =
	| "spam"
	| "harassment"
	| "hate"
	| "spoiler"
	| "inappropriate"
	| "other";

// Signale le commentaire d'un autre utilisateur (il ne lui sera plus affiché)
export const reportReview = async (
	reviewId: number,
	reason: ReportReason
): Promise<boolean> => {
	try {
		const response = await ApiHelper.post(`/reviews/${reviewId}/report`, {
			reason
		});
		return response.success;
	} catch {
		return false;
	}
};

// Enregistre la note (sur 10) de l'utilisateur pour la cible
export const postRating = async (
	target: ReviewTarget,
	userId: string,
	rating: number
) => {
	try {
		const response = await ApiHelper.post("/reviews", {
			id: "",
			rating,
			comment: null,
			isSpoiler: false,
			...targetFields(target),
			tvEpisodeId: null,
			userId,
			createdAt: Date.now(),
			user: { username: "", picture: "" }
		});
		return { success: response.success };
	} catch (error) {
		return { success: false };
	}
};

export const postFeedback = (movieId: number, userId: string, rating: number) =>
	postRating({ kind: "movie", id: movieId }, userId, rating);
