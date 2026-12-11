import { ApiHelper } from "@/src/utils/axios";

/**
 * Fetch detailed information about a specific TV series by its ID.
 * @param serieId The TMDB identifier of the series.
 * @returns An object containing success status and series data or an error message.
 */
export const fetchSerieDetails = async (serieId: number) => {
	try {
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`/tv/id/${serieId}`
		);
		return data;
	} catch (error: any) {
		return {
			success: false,
			data: "Impossible de récupérer la série"
		};
	}
};

/**
 * Fetch the details of a season of a TV series, with its episodes.
 * @param serieId The TMDB identifier of the series.
 * @param seasonNumber The number of the season.
 * @returns An object containing success status and season data or an error message.
 */
export const fetchSeasonDetails = async (
	serieId: number,
	seasonNumber: number
) => {
	try {
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`/tv/id/${serieId}/season/${seasonNumber}`
		);
		return data;
	} catch (error: any) {
		return {
			success: false,
			data: "Impossible de récupérer la saison"
		};
	}
};

/**
 * Fetch the details of an episode of a TV series.
 * @param serieId The TMDB identifier of the series.
 * @param seasonNumber The number of the season.
 * @param episodeNumber The number of the episode in the season.
 * @returns An object containing success status and episode data or an error message.
 */
export const fetchEpisodeDetails = async (
	serieId: number,
	seasonNumber: number,
	episodeNumber: number
) => {
	try {
		const data: { success: boolean; data: any } = await ApiHelper.get(
			`/tv/id/${serieId}/season/${seasonNumber}/episode/${episodeNumber}`
		);
		return data;
	} catch (error: any) {
		return {
			success: false,
			data: "Impossible de récupérer l'épisode"
		};
	}
};

export type WatchedEpisode = {
	season_number: number;
	episode_number: number;
};

type WatchedResponse = { success: boolean; data: WatchedEpisode[] | string };

/**
 * Fetch the episodes of a series watched by the logged-in user.
 * Every write below returns the same updated list.
 * @param serieId The TMDB identifier of the series.
 */
export const fetchWatchedEpisodes = async (
	serieId: number
): Promise<WatchedResponse> => {
	try {
		return await ApiHelper.get(`/tv/id/${serieId}/watched`);
	} catch (error: any) {
		return {
			success: false,
			data: "Impossible de récupérer les épisodes vus"
		};
	}
};

/**
 * Mark an episode as watched, or as not watched.
 */
export const setEpisodeWatched = async (
	serieId: number,
	seasonNumber: number,
	episodeNumber: number,
	watched: boolean
): Promise<WatchedResponse> => {
	const url = `/tv/id/${serieId}/season/${seasonNumber}/episode/${episodeNumber}/watched`;
	try {
		return watched
			? await ApiHelper.put(url, {})
			: await ApiHelper.delete(url);
	} catch (error: any) {
		return { success: false, data: "Impossible de modifier l'épisode" };
	}
};

/**
 * Mark every aired episode of a season as watched, or the whole season as not watched.
 */
export const setSeasonWatched = async (
	serieId: number,
	seasonNumber: number,
	watched: boolean
): Promise<WatchedResponse> => {
	const url = `/tv/id/${serieId}/season/${seasonNumber}/watched`;
	try {
		return watched
			? await ApiHelper.put(url, {})
			: await ApiHelper.delete(url);
	} catch (error: any) {
		return { success: false, data: "Impossible de modifier la saison" };
	}
};
