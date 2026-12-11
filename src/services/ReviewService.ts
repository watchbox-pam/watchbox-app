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
