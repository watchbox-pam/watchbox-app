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
