import { useEffect, useState } from "react";
import {
	ActivityIndicator,
	ScrollView,
	Text,
	TouchableOpacity,
	View
} from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import ImportMovies, {
	ImportProvider
} from "@/src/components/Param/ImportMovies";
import { fetchMovieImportOptions } from "@/src/services/ProviderService";
import { importMoviesFromProvider } from "@/src/utils/importMovies";
import StyledText from "@/src/components/StyledText";
import styles from "@/src/styles/ImportMoviesOnboardingStyle";

export type ImportOption = {
	id: number;
	name: string;
	logo_path: string;
};

const ImportMoviesOnboardingScreen = () => {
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
			if (imported) router.replace("/");
		} finally {
			setIsImporting(false);
		}
	};

	return (
		<ScrollView contentContainerStyle={styles.container}>
			<View style={styles.content}>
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
					onPress={() => router.replace("/")}>
					<Text style={styles.skipText}>
						Passer et découvrir WatchBox
					</Text>
				</TouchableOpacity>
			</View>
		</ScrollView>
	);
};

export default ImportMoviesOnboardingScreen;
