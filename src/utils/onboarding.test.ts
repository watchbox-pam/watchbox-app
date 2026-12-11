import { routeAfterLogin } from "./onboarding";

jest.mock("expo-router", () => ({}));

describe("routeAfterLogin", () => {
	it("envoie vers l'onboarding s'il n'est pas fait", () => {
		expect(routeAfterLogin(false)).toBe("/onboarding/providers");
		expect(routeAfterLogin(false, "/importMovies")).toBe(
			"/onboarding/providers"
		);
	});

	it("envoie vers l'accueil s'il est fait", () => {
		expect(routeAfterLogin(true)).toBe("/");
		expect(routeAfterLogin(true, "/importMovies")).toBe("/");
	});

	it("utilise la route de repli si le statut est absent ou inconnu", () => {
		expect(routeAfterLogin(undefined)).toBe("/");
		expect(routeAfterLogin(null)).toBe("/");
		expect(routeAfterLogin(undefined, "/importMovies")).toBe(
			"/importMovies"
		);
	});
});
