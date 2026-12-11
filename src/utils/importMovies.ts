import Toast from "react-native-toast-message";
import { ImportProvider } from "@/src/components/profile/Param/ImportMovies";
import { UploadFileToPlaylist } from "@/src/services/PlaylistService";
import { pickDocument } from "@/src/utils/pickDocument";

export const importMoviesFromProvider = async (
	provider: ImportProvider
): Promise<boolean> => {
	let mimeType: string | string[];
	switch (provider) {
		case ImportProvider.Netflix:
			mimeType = ["text/csv", "text/comma-separated-values"];
			break;
		case ImportProvider.Letterboxd:
			mimeType = "application/zip";
			break;
		default:
			Toast.show({
				type: "error",
				text1: "Erreur",
				text2: "Ce service d'importation n'est pas pris en charge"
			});
			return false;
	}

	try {
		const file = await pickDocument(mimeType);
		if (!file) return false;

		if (!file.uri || !file.mimeType || !file.name) {
			Toast.show({
				type: "error",
				text1: "Erreur",
				text2: "Fichier invalide"
			});
			return false;
		}

		const result = await UploadFileToPlaylist(
			file.uri,
			file.mimeType,
			file.name,
			provider.toString()
		);
		if (!result.success) {
			Toast.show({
				type: "error",
				text1: "Erreur d'importation",
				text2: result.message
			});
			return false;
		}

		Toast.show({
			type: "success",
			text1: "Importation terminée",
			text2: result.message
		});
		return true;
	} catch {
		Toast.show({
			type: "error",
			text1: "Erreur d'importation",
			text2: "Impossible d'importer ce fichier"
		});
		return false;
	}
};
