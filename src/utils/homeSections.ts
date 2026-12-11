import {
	BecauseYouLiked,
	RecommendedMovie
} from "@/src/services/RecommendationService";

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
	because: BecauseYouLiked = { anchorTitle: null, movies: [] }
): HomeSection[] {
	const recommendedIds = new Set(recommended.map((m) => m.id));
	const similar = because.movies.filter((m) => !recommendedIds.has(m.id));
	const hidden = new Set([...recommendedIds, ...similar.map((m) => m.id)]);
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

	sections.push({
		kind: "popular",
		title: "Populaires",
		featured: !hasRecommendations,
		day: visible(popularDay),
		week: visible(popularWeek)
	});

	return sections;
}
