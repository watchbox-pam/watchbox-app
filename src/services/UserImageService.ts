import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { ApiHelper } from "@/src/utils/axios";

const baseURL = (process.env.EXPO_PUBLIC_BASE_API_URL ?? "").replace(
	/\/+$/,
	""
);
const UPLOAD_TIMEOUT_MS = 30000;

export type UserImageKind = "picture" | "banner";

// Recadrage proposé par le sélecteur ; le back recadre et redimensionne de toute façon (400 x 400, 1500 x 500)
const ASPECTS: Record<UserImageKind, [number, number]> = {
	picture: [1, 1],
	banner: [3, 1]
};

// Réduite sur le téléphone avant l'envoi (~100 Ko au lieu de plusieurs centaines) : plus rapide en 4G.
// Le back ré-encode ensuite en WebP 400 x 400 / 1500 x 500.
const MAX_WIDTH: Record<UserImageKind, number> = {
	picture: 800,
	banner: 1500
};
const JPEG_QUALITY = 0.8;

async function shrink(
	uri: string,
	width: number,
	kind: UserImageKind
): Promise<{ uri: string; type: string }> {
	// Chargé à la demande : si le build installé n'a pas le module natif (build antérieur à son
	// ajout), on envoie l'image telle quelle au lieu de faire planter l'écran Profil.
	let manipulator: typeof import("expo-image-manipulator");
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		manipulator = require("expo-image-manipulator");
	} catch {
		return { uri, type: "image/jpeg" };
	}
	const { ImageManipulator, SaveFormat } = manipulator;
	try {
		const context = ImageManipulator.manipulate(uri);
		if (width > MAX_WIDTH[kind]) context.resize({ width: MAX_WIDTH[kind] });
		const image = await context.renderAsync();
		const result = await image.saveAsync({
			compress: JPEG_QUALITY,
			format: SaveFormat.JPEG
		});
		return { uri: result.uri, type: "image/jpeg" };
	} catch {
		return { uri, type: "image/jpeg" }; // en cas d'échec, on envoie l'original
	}
}

export type UserImageResult =
	| { success: true; path: string }
	| { success: false; cancelled?: boolean; error?: string };

/** Ouvre la galerie, envoie l'image choisie et renvoie son nouveau chemin. */
export async function pickAndUploadUserImage(
	kind: UserImageKind
): Promise<UserImageResult> {
	const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
	if (!permission.granted) {
		return {
			success: false,
			error: "Autorise l'accès à tes photos dans les réglages du téléphone."
		};
	}
	const picked = await ImagePicker.launchImageLibraryAsync({
		mediaTypes: ["images"],
		allowsEditing: true,
		aspect: ASPECTS[kind],
		quality: 1 // la compression se fait après la réduction (shrink)
	});
	if (picked.canceled || !picked.assets?.length) {
		return { success: false, cancelled: true };
	}
	const asset = picked.assets[0];

	const formData = new FormData();
	const file = await shrink(asset.uri, asset.width, kind);
	formData.append("file", {
		uri: file.uri,
		type: file.type,
		name: `${kind}.jpg`
	} as unknown as Blob);

	// fetch (et pas axios) pour l'envoi de fichier : sous Android, axios + FormData échoue parfois
	// en « Network Error » sans raison. Pas de Content-Type : fetch ajoute lui-même le « boundary ».
	const token =
		Platform.OS === "ios" || Platform.OS === "android"
			? await SecureStore.getItemAsync("token")
			: localStorage.getItem("token");
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
	try {
		const response = await fetch(`${baseURL}/users/me/${kind}`, {
			method: "PUT",
			headers: {
				Authorization: `Bearer ${token}`,
				Accept: "application/json"
			},
			body: formData,
			signal: controller.signal
		});
		const data = await response.json().catch(() => null);
		if (response.ok && typeof data?.path === "string") {
			return { success: true, path: data.path };
		}
		return {
			success: false,
			error:
				typeof data?.detail === "string"
					? data.detail
					: "L'image n'a pas pu être envoyée."
		};
	} catch (error) {
		console.warn("[UserImage] échec de l'envoi", kind, String(error));
		return {
			success: false,
			error:
				error instanceof Error && error.name === "AbortError"
					? "L'envoi a pris trop de temps, réessaie."
					: "Impossible de joindre le serveur."
		};
	} finally {
		clearTimeout(timer);
	}
}

export async function removeUserImage(kind: UserImageKind): Promise<boolean> {
	const response = await ApiHelper.delete(`/users/me/${kind}`);
	return response.success;
}
