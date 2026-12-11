import { useEffect, useState } from "react";
import {
	ActivityIndicator,
	ScrollView,
	Text,
	TouchableOpacity,
	View
} from "react-native";
import { Href, router, useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import ImportMovies, {
	ImportProvider
} from "@/src/components/profile/Param/ImportMovies";
import {
	fetchMovieImportOptions,
	ImportOption
} from "@/src/services/ProviderService";
import { importMoviesFromProvider } from "@/src/utils/importMovies";
import StyledText from "@/src/components/StyledText";
import styles from "@/src/styles/ImportMoviesOnboardingStyle";

// Étape suivante quand la page fait partie de l'onboarding (plateformes → import → swipe)
const ONBOARDING_NEXT_ROUTE: Href = "/onboarding/swipe";

const ImportMoviesOnboardingScreen = () => {
	// ?onboarding=1 : ouverte depuis l'écran des plateformes (WBX-215).
	// Sans ce paramètre (première connexion avec un back plus ancien), on garde le comportement d'origine.
	const { onboarding } = useLocalSearchParams<{ onboarding?: string }>();
	const inOnboarding = onboarding === "1";
	const nextRoute: Href = inOnboarding ? ONBOARDING_NEXT_ROUTE : "/";

	const [movieImports, setMovieImports] = useState<ImportOption[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isImporting, setIsImporting] = useState(false);

	useEffect(() => {
		const loadImportOptions = async () => {
			const result = await fetchMovieImportOptions();
			if (result.success && Array.isArray(result.data)) {
				setMovieImports(result.data);
			} else {
				Toast.show({
					type: "error",
					text1: "Erreur",
					text2: "Impossible de récupérer les options d'importation"
				});
			}
			setIsLoading(false);
		};

		loadImportOptions();
	}, []);

	const handleImportProvider = async (provider: ImportProvider) => {
		setIsImporting(true);
		try {
			const imported = await importMoviesFromProvider(provider);
			if (imported) router.replace(nextRoute);
		} finally {
			setIsImporting(false);
		}
	};

	return (
		<ScrollView contentContainerStyle={styles.container}>
			<View style={styles.content}>
				{inOnboarding && <Text style={styles.step}>Étape 2 sur 3</Text>}
				<StyledText style={styles.title}>
					Bienvenue sur WatchBox !
				</StyledText>
				<Text style={styles.description}>
					Vous pouvez importer vos films depuis un service que vous
					utilisez déjà. Cette étape est facultative.
				</Text>

				{isLoading ? (
					<ActivityIndicator
						size="large"
						color="#fff"
						style={styles.loader}
					/>
				) : (
					<ImportMovies
						movieImports={movieImports}
						onImportProvider={handleImportProvider}
						isLoading={isImporting}
					/>
				)}

				<TouchableOpacity
					accessibilityRole="button"
					style={styles.skipButton}
					disabled={isImporting}
					onPress={() => router.replace(nextRoute)}>
					<Text style={styles.skipText}>
						{inOnboarding
							? "Passer cette étape"
							: "Passer et découvrir WatchBox"}
					</Text>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
};

export default ImportMoviesOnboardingScreen;
