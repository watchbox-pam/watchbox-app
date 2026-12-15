import {
	fireEvent,
	render,
	screen,
	waitFor
} from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import ImportMoviesOnboardingScreen from "./ImportMoviesOnboardingScreen";
import { importMoviesFromProvider } from "@/src/utils/importMovies";

jest.mock("expo-router", () => ({
	router: { replace: jest.fn() },
	useLocalSearchParams: jest.fn()
}));
jest.mock("react-native-toast-message", () => ({ show: jest.fn() }));
jest.mock("@/src/components/common/StyledText", () => {
	const { Text } = jest.requireActual("react-native");
	const MockStyledText = (props: any) => <Text {...props} />;
	return MockStyledText;
});
jest.mock("@/src/services/ProviderService", () => ({
	fetchMovieImportOptions: jest.fn(async () => ({
		success: true,
		data: [{ id: 1, name: "Netflix" }]
	}))
}));
jest.mock("@/src/utils/importMovies", () => ({
	importMoviesFromProvider: jest.fn()
}));
// Le composant d'import est remplacé : un bouton déclenche l'import Netflix
jest.mock("@/src/components/profile/Param/ImportMovies", () => {
	const { Text } = jest.requireActual("react-native");
	const MockImportMovies = (props: any) => (
		<Text onPress={() => props.onImportProvider(1)}>Importer Netflix</Text>
	);
	return { __esModule: true, default: MockImportMovies, ImportProvider: {} };
});

const mockedParams = useLocalSearchParams as jest.Mock;
const mockedImport = importMoviesFromProvider as jest.Mock;

describe("ImportMoviesOnboardingScreen", () => {
	beforeEach(() => jest.clearAllMocks());

	describe("pendant l'onboarding (?onboarding=1)", () => {
		beforeEach(() => mockedParams.mockReturnValue({ onboarding: "1" }));

		it("affiche l'étape et passe au swipe", async () => {
			render(<ImportMoviesOnboardingScreen />);

			expect(screen.getByText("Étape 2 sur 3")).toBeTruthy();
			fireEvent.press(screen.getByText("Passer cette étape"));

			expect(router.replace).toHaveBeenCalledWith("/onboarding/swipe");
		});

		it("va au swipe après un import réussi", async () => {
			mockedImport.mockResolvedValue(true);
			render(<ImportMoviesOnboardingScreen />);

			fireEvent.press(await screen.findByText("Importer Netflix"));

			await waitFor(() =>
				expect(router.replace).toHaveBeenCalledWith("/onboarding/swipe")
			);
		});
	});

	it("hors onboarding, garde le comportement d'origine (accueil)", async () => {
		mockedParams.mockReturnValue({});
		render(<ImportMoviesOnboardingScreen />);

		expect(screen.queryByText("Étape 2 sur 3")).toBeNull();
		fireEvent.press(screen.getByText("Passer et découvrir WatchBox"));

		expect(router.replace).toHaveBeenCalledWith("/");
	});
});
