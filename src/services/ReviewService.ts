import { ApiHelper } from "@/src/utils/axios";
import Review from "@/src/models/Review";

export const createReview = async (review: Review) => {
	try {
		const response = await ApiHelper.post("/reviews", {
			id: "",
			rating: review.rating,
			comment: review.comment,
			isSpoiler: review.isSpoiler,
			movieId: review.mediaId,
			tvId: null,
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

export const getReviewsByMedia = async (mediaId: number) => {
	try {
		const response = await ApiHelper.get(`/reviews/movie/${mediaId}`);
		if (response.success) return { data: response.data, success: true };
		return { data: [], success: false };
	} catch (error: any) {
		return { data: [], success: false };
	}
};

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

// Note (sur 10) que l'utilisateur connecté a donnée au film, ou null
export const getMyRating = async (mediaId: number): Promise<number | null> => {
	try {
		const response = await ApiHelper.get(`/reviews/movie/${mediaId}/me`);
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
	"spam" | "harassment" | "hate" | "spoiler" | "inappropriate" | "other";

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

export const postFeedback = async (
	movieId: number,
	userId: string,
	rating: number
) => {
	try {
		const response = await ApiHelper.post("/reviews", {
			id: "",
			rating,
			comment: null,
			isSpoiler: false,
			movieId,
			tvId: null,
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
