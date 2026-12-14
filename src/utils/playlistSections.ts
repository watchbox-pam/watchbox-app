export type PlaylistSection = {
	// undefined: movies and series together
	mediaType?: "movie" | "tv";
	label?: string;
};

// Default playlists shown in two parts on the profile: their movies, then their series
const SPLIT_PLAYLISTS = ["Watchlist", "Favoris"];

/**
 * How a playlist is shown on a profile: one block, or a "Films" block and a "Séries" block.
 * The history is split the same way, but with its own counters, in the profile screens.
 */
export const playlistSections = (title: string): PlaylistSection[] =>
	SPLIT_PLAYLISTS.includes(title)
		? [
				{ mediaType: "movie", label: "Films" },
				{ mediaType: "tv", label: "Séries" }
			]
		: [{}];
