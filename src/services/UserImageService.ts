import * as ImagePicker from "expo-image-picker";
import { ApiHelper } from "@/src/utils/axios";

export type UserImageKind = "picture" | "banner";

// Recadrage proposé par le sélecteur ; le back recadre et redimensionne de toute façon (400 x 400, 1500 x 500)
const ASPECTS: Record<UserImageKind, [number, number]> = {
	picture: [1, 1],
	banner: [3, 1]
};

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
		quality: 0.85
	});
	if (picked.canceled || !picked.assets?.length) {
		return { success: false, cancelled: true };
	}
	const asset = picked.assets[0];
	const formData = new FormData();
	formData.append("file", {
		uri: asset.uri,
		type: asset.mimeType ?? "image/jpeg",
		name: asset.fileName ?? `${kind}.jpg`
	} as unknown as Blob);

	const response = await ApiHelper.uploadFile(
		`/users/me/${kind}`,
		formData,
		{ headers: { "Content-Type": "multipart/form-data" }, timeout: 30000 },
		"put"
	);
	const path = (response.data as { path?: unknown } | undefined)?.path;
	if (response.success && typeof path === "string") {
		return { success: true, path };
	}
	return {
		success: false,
		error:
			typeof response.data === "string"
				? response.data
				: "L'image n'a pas pu être envoyée."
	};
}

export async function removeUserImage(kind: UserImageKind): Promise<boolean> {
	const response = await ApiHelper.delete(`/users/me/${kind}`);
	return response.success;
}
