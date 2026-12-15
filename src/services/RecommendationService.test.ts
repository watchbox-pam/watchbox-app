import { ApiHelper } from "@/src/utils/axios";
import {
	fetchBecauseYouLiked,
	fetchHomeRecommendations
} from "./RecommendationService";

jest.mock("@/src/utils/axios", () => ({
	ApiHelper: { get: jest.fn() }
}));

const mockedGet = ApiHelper.get as jest.Mock;

describe("fetchHomeRecommendations", () => {
	beforeEach(() => jest.clearAllMocks());

	it("appelle la route home avec la limite demandée", async () => {
		mockedGet.mockResolvedValue({ success: true, data: [] });

		await fetchHomeRecommendations(12);

		expect(mockedGet).toHaveBeenCalledWith(
			"/recommendations/home?limit=12"
		);
	});

	it("ne garde que les films valides", async () => {
		mockedGet.mockResolvedValue({
			success: true,
			data: [
				{ id: 1, title: "Film", poster_path: "/1.jpg", weight: 0.9 },
				{ id: "2", title: "Id texte" },
				{ title: "Sans id" },
				null
			]
		});

		expect(await fetchHomeRecommendations()).toEqual([
			{ id: 1, title: "Film", poster_path: "/1.jpg", weight: 0.9 }
		]);
	});

	it("renvoie une liste vide en cas d'erreur", async () => {
		mockedGet.mockResolvedValue({ success: false, data: "Network Error" });

		expect(await fetchHomeRecommendations()).toEqual([]);
	});
});

describe("fetchBecauseYouLiked", () => {
	beforeEach(() => jest.clearAllMocks());

	it("renvoie le titre du film aimé et les films valides", async () => {
		mockedGet.mockResolvedValue({
			success: true,
			data: {
				anchor: { id: 10, title: "Iron Man 2" },
				movies: [
					{ id: 1, title: "Iron Man 3", poster_path: "/1.jpg" },
					{ id: "x" }
				]
			}
		});

		expect(await fetchBecauseYouLiked(8)).toEqual({
			anchorTitle: "Iron Man 2",
			movies: [{ id: 1, title: "Iron Man 3", poster_path: "/1.jpg" }]
		});
		expect(mockedGet).toHaveBeenCalledWith(
			"/recommendations/because-you-liked?limit=8"
		);
	});

	it("ne renvoie rien sans film aimé ou en cas d'erreur", async () => {
		mockedGet.mockResolvedValueOnce({
			success: true,
			data: { anchor: null, movies: [] }
		});
		expect(await fetchBecauseYouLiked()).toEqual({
			anchorTitle: null,
			movies: []
		});

		mockedGet.mockResolvedValueOnce({ success: false, data: "Erreur" });
		expect(await fetchBecauseYouLiked()).toEqual({
			anchorTitle: null,
			movies: []
		});
	});
});
