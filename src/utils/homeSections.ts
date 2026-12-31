import {
	BecauseYouLiked,
	HomeTheme,
	RecommendedMovie
} from "@/src/services/RecommendationService";

// Un carrousel thématique n'est affiché qu'avec assez de films (après retrait des doublons)
export const MIN_THEME_MOVIES = 5;

export type HomeSection =
	| {
			kind: "for-you";
			title: string;
			subtitle: string;
			movies: RecommendedMovie[];
	  }
	| {
			kind: "because";
			title: string;
			movies: RecommendedMovie[];
	  }
	| {
			kind: "theme";
			key: string;
			title: string;
			subtitle: string | null;
			movies: RecommendedMovie[];
	  }
	| {
			kind: "popular";
			title: string;
			featured: boolean;
			day: RecommendedMovie[];
			week: RecommendedMovie[];
	  };

export function buildHomeSections(
	popularDay: RecommendedMovie[],
	popularWeek: RecommendedMovie[],
	recommended: RecommendedMovie[],
	because: BecauseYouLiked = { anchorTitle: null, movies: [] },
	themes: HomeTheme[] = []
): HomeSection[] {
	const recommendedIds = new Set(recommended.map((m) => m.id));
	const similar = because.movies.filter((m) => !recommendedIds.has(m.id));
	const hidden = new Set([...recommendedIds, ...similar.map((m) => m.id)]);
	// Carrousels thématiques : sans les films déjà montrés plus haut
	const themeSections: HomeSection[] = [];
	themes.forEach((theme, index) => {
		const movies = theme.movies.filter((m) => !hidden.has(m.id));
		if (movies.length < MIN_THEME_MOVIES) return;
		movies.forEach((m) => hidden.add(m.id));
		themeSections.push({
			kind: "theme",
			key: `theme-${theme.kind}-${index}`,
			title: theme.title,
			subtitle: theme.subtitle,
			movies
		});
	});
	const visible = (movies: RecommendedMovie[]) =>
		movies.filter((m) => !hidden.has(m.id));
	const hasRecommendations = recommended.length > 0;
	const sections: HomeSection[] = [];

	if (hasRecommendations) {
		sections.push({
			kind: "for-you",
			title: "Pour vous",
			subtitle: "Sélectionnés selon vos goûts",
			movies: recommended
		});
	}

	if (because.anchorTitle && similar.length > 0) {
		sections.push({
			kind: "because",
			title: `Parce que vous avez aimé ${because.anchorTitle}`,
			movies: similar
		});
	}

	sections.push(...themeSections);

	sections.push({
		kind: "popular",
		title: "Populaires",
		featured: !hasRecommendations,
		day: visible(popularDay),
		week: visible(popularWeek)
	});

	return sections;
}

// Séries : « Populaires » d'abord, puis les carrousels thématiques sans les séries déjà affichées
export function buildSeriesThemes(
	popular: { id: number }[],
	themes: HomeTheme[]
): HomeTheme[] {
	const shown = new Set(popular.map((s) => s.id));
	const result: HomeTheme[] = [];
	for (const theme of themes) {
		const movies = theme.movies.filter((s) => !shown.has(s.id));
		if (movies.length < MIN_THEME_MOVIES) continue;
		movies.forEach((s) => shown.add(s.id));
		result.push({ ...theme, movies });
	}
	return result;
}
