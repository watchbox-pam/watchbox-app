import { useCallback, useMemo, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";

import {
	fetchWatchedEpisodes,
	setEpisodeWatched,
	setSeasonWatched,
	WatchedEpisode
} from "@/src/services/SerieDetailService";

const key = (season: number, episode: number) => `${season}-${episode}`;

/**
 * Watched episodes of a series for the logged-in user.
 * Reloaded each time the screen gets the focus, so the series, season and
 * episode pages stay in sync when navigating back and forth.
 */
export default function useWatchedEpisodes(serieId: number) {
	const [watched, setWatched] = useState<WatchedEpisode[]>([]);

	const apply = useCallback(
		async (request: Promise<{ success: boolean; data: unknown }>) => {
			const response = await request;
			if (response.success && Array.isArray(response.data)) {
				setWatched(response.data as WatchedEpisode[]);
			}
			return response.success;
		},
		[]
	);

	const refresh = useCallback(() => {
		if (!serieId) return;
		apply(fetchWatchedEpisodes(serieId));
	}, [serieId, apply]);

	useFocusEffect(refresh);

	const watchedKeys = useMemo(
		() =>
			new Set(watched.map((w) => key(w.season_number, w.episode_number))),
		[watched]
	);

	const isWatched = useCallback(
		(season: number, episode: number) =>
			watchedKeys.has(key(season, episode)),
		[watchedKeys]
	);

	const countInSeason = useCallback(
		(season: number) =>
			watched.filter((w) => w.season_number === season).length,
		[watched]
	);

	const toggleEpisode = useCallback(
		async (season: number, episode: number) => {
			const markAsWatched = !isWatched(season, episode);
			const previous = watched;

			// Optimistic update: the icon changes right away
			setWatched((current) =>
				markAsWatched
					? [
							...current,
							{ season_number: season, episode_number: episode }
						]
					: current.filter(
							(w) =>
								w.season_number !== season ||
								w.episode_number !== episode
						)
			);

			const success = await apply(
				setEpisodeWatched(serieId, season, episode, markAsWatched)
			);
			if (!success) {
				// The server didn't save it: put the icon back as it was
				setWatched(previous);
				Toast.show({
					type: "error",
					text1: "Erreur",
					text2: "Impossible de modifier l'épisode"
				});
			}
		},
		[serieId, watched, isWatched, apply]
	);

	const setSeason = useCallback(
		(season: number, markAsWatched: boolean) =>
			apply(setSeasonWatched(serieId, season, markAsWatched)),
		[serieId, apply]
	);

	return { watched, isWatched, countInSeason, toggleEpisode, setSeason };
}
