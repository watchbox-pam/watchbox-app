import { ApiHelper } from "@/src/utils/axios";
import {
	fetchOnboardingMovies,
	getOnboardingStatus
} from "./OnboardingService";

jest.mock("@/src/utils/axios", () => ({
	ApiHelper: { get: jest.fn(), post: jest.fn() }
}));

const mockedGet = ApiHelper.get as jest.Mock;

describe("OnboardingService", () => {
	beforeEach(() => jest.clearAllMocks());

	it("ne garde que les films valides", async () => {
		mockedGet.mockResolvedValue({
			success: true,
			data: [
				{ id: 1, title: "Film", poster_path: "/1.jpg" },
				{ id: "2", title: "Id texte" },
				{ id: 3 },
				null
			]
		});

		expect(await fetchOnboardingMovies()).toEqual([
			{ id: 1, title: "Film", poster_path: "/1.jpg" }
		]);
	});

	it("renvoie une liste vide si la réponse n'est pas une liste", async () => {
		mockedGet.mockResolvedValue({ success: false, data: "Network Error" });

		expect(await fetchOnboardingMovies()).toEqual([]);
	});

	it("lit le statut d'onboarding, ou null s'il est inconnu", async () => {
		mockedGet.mockResolvedValueOnce({
			success: true,
			data: { onboarding_completed: false }
		});
		expect(await getOnboardingStatus()).toBe(false);

		mockedGet.mockResolvedValueOnce({ success: true, data: {} });
		expect(await getOnboardingStatus()).toBeNull();

		mockedGet.mockResolvedValueOnce({
			success: false,
			data: "Network Error"
		});
		expect(await getOnboardingStatus()).toBeNull();
	});
});
