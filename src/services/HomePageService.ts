import { ApiHelper } from "@/src/utils/axios";

type TimePeriods = "day" | "week";

/**
 * Service for fetching popular movies from the API
 */
export const fetchPopular = async (timePeriod: TimePeriods) => {
	try {
		// Fetch popular movies based on a time period (day or week), page 1 by default
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`movies/popular/${timePeriod}?page=1`
		);
		return data;
	} catch (error: any) {
		// Return error object in case of failure
		return {
			success: false,
			data: "Impossible de récupérer les films"
		};
	}
};

/**
 * Service for fetching popular TV series from the API
 */
export const fetchPopularSeries = async (timePeriod: TimePeriods) => {
	try {
		// Fetch popular series based on a time period (day or week), page 1 by default
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`tv/popular/${timePeriod}?page=1`
		);
		return data;
	} catch (error: any) {
		// Return error object in case of failure
		return {
			success: false,
			data: "Impossible de récupérer les séries"
		};
	}
};

/**
 * Service for fetching movies by genre from the API
 */
export const fetchGenre = async (genre: string) => {
	try {
		// Fetch movies based on a specific genre
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`movies/genres/${genre}`
		);
		return data;
	} catch (error: any) {
		// Return error object in case of failure
		return {
			success: false,
			data: "Impossible de récupérer les films"
		};
	}
};

/**
 * Service for fetching TV series by genre from the API
 * @param genre TMDB series genre id (10759 = Action & Adventure, 35 = Comédie, 18 = Drame)
 */
export const fetchSeriesGenre = async (genre: string) => {
	try {
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`tv/genres/${genre}`
		);
		return data;
	} catch (error: any) {
		return {
			success: false,
			data: "Impossible de récupérer les séries"
		};
	}
};
