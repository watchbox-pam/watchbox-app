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
