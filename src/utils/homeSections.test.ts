import {
	buildHomeSections,
	buildSeriesThemes,
	HomeSection
} from "./homeSections";

const film = (id: number) => ({
	id,
	title: `Film ${id}`,
	poster_path: `/${id}.jpg`
});

const popularOf = (sections: HomeSection[]) => {
	const popular = sections.find((s) => s.kind === "popular");
	if (popular?.kind !== "popular") throw new Error("pas de populaires");
	return popular;
};

describe("buildHomeSections", () => {
	it("ordonne Pour vous puis Populaires, sans les émotions", () => {
		const sections = buildHomeSections([film(1)], [film(2)], [film(3)]);

		expect(sections.map((s) => s.kind)).toEqual(["for-you", "popular"]);
		expect(sections[0]).toMatchObject({ movies: [film(3)] });
		expect(popularOf(sections)).toMatchObject({
			featured: false,
			day: [film(1)],
			week: [film(2)]
		});
	});

	it("sans recommandation, met les populaires en vedette en haut", () => {
		const sections = buildHomeSections([film(1)], [film(2)], []);

		expect(sections.map((s) => s.kind)).toEqual(["popular"]);
		expect(popularOf(sections).featured).toBe(true);
	});

	it("ne contient plus de lignes par genre", () => {
		const titles = buildHomeSections([], [], [film(1)]).map((s) => s.title);

		expect(titles).not.toEqual(
			expect.arrayContaining(["Action", "Comédie", "Drama"])
		);
	});

	it("ne remontre pas dans les populaires un film déjà dans « Pour vous »", () => {
		const popular = popularOf(
			buildHomeSections([film(1), film(2)], [film(2), film(3)], [film(2)])
		);

		expect(popular.day).toEqual([film(1)]);
		expect(popular.week).toEqual([film(3)]);
	});

	describe("ligne « Parce que vous avez aimé »", () => {
		it("s'affiche sous « Pour vous » avec le titre du film aimé", () => {
			const sections = buildHomeSections([film(1)], [], [film(3)], {
				anchorTitle: "Iron Man 2",
				movies: [film(4), film(5)]
			});

			expect(sections.map((s) => s.kind)).toEqual([
				"for-you",
				"because",
				"popular"
			]);
			expect(sections[1]).toMatchObject({
				title: "Parce que vous avez aimé Iron Man 2",
				movies: [film(4), film(5)]
			});
		});

		it("ne répète pas « Pour vous » et sort ses films des populaires", () => {
			const sections = buildHomeSections(
				[film(4), film(9)],
				[],
				[film(3)],
				{ anchorTitle: "X", movies: [film(3), film(4)] }
			);

			expect(sections[1]).toMatchObject({ movies: [film(4)] });
			expect(popularOf(sections).day).toEqual([film(9)]);
		});

		it("est masquée sans film aimé", () => {
			const keys = buildHomeSections([], [], [film(3)], {
				anchorTitle: null,
				movies: []
			}).map((s) => s.kind);

			expect(keys).not.toContain("because");
		});
	});

	describe("carrousels thématiques", () => {
		const theme = (kind: string, title: string, ids: number[]) => ({
			kind,
			title,
			subtitle: null,
			movies: ids.map(film)
		});

		it("s'affichent entre « Parce que vous avez aimé » et les populaires", () => {
			const sections = buildHomeSections(
				[film(90)],
				[film(90)],
				[film(1)],
				{ anchorTitle: "Inception", movies: [film(2)] },
				[theme("actor", "Avec Leonardo DiCaprio", [10, 11, 12, 13, 14])]
			);
			expect(sections.map((s) => s.kind)).toEqual([
				"for-you",
				"because",
				"theme",
				"popular"
			]);
		});

		it("retirent les films déjà montrés et masquent un carrousel trop court", () => {
			const sections = buildHomeSections(
				[],
				[],
				[film(10), film(11)],
				undefined,
				[
					theme("actor", "Avec X", [10, 11, 12, 13, 14]),
					theme(
						"genre",
						"Comédies à découvrir",
						[20, 21, 22, 23, 24, 25]
					)
				]
			);
			const themes = sections.filter((s) => s.kind === "theme");
			expect(themes.map((s) => s.title)).toEqual([
				"Comédies à découvrir"
			]);
		});

		it("sortent leurs films des populaires", () => {
			const sections = buildHomeSections(
				[film(20), film(99)],
				[],
				[],
				undefined,
				[theme("new", "Les nouveautés", [20, 21, 22, 23, 24])]
			);
			expect(popularOf(sections).day.map((m) => m.id)).toEqual([99]);
		});
	});

	describe("carrousels des séries", () => {
		it("retirent les populaires et les doublons, masquent les trop courts", () => {
			const theme = (title: string, ids: number[]) => ({
				kind: "genre",
				title,
				subtitle: null,
				movies: ids.map(film)
			});
			const result = buildSeriesThemes(
				[film(1), film(2)],
				[
					theme("Comédies à découvrir", [1, 2, 3, 4, 5, 6, 7]),
					theme("Drames à découvrir", [3, 4, 8, 9, 10, 11])
				]
			);
			expect(result.map((t) => t.title)).toEqual([
				"Comédies à découvrir"
			]);
			expect(result[0].movies.map((m) => m.id)).toEqual([3, 4, 5, 6, 7]);
		});
	});
});
