import { ImageSourcePropType } from "react-native";

const baseURL = process.env.EXPO_PUBLIC_BASE_API_URL ?? "";

const DEFAULT_AVATAR = require("@/src/assets/images/default-user.png");
const DEFAULT_BANNER = require("@/src/assets/images/banniere default.png");

/**
 * URL d'une photo de profil ou d'une bannière envoyée par l'utilisateur, servie par le back sous /media.
 * null pour l'image par défaut (valeur « default.png » des anciens comptes, ou rien).
 */
export function userImageUrl(path?: string | null): string | null {
	if (!path || path === "default.png") return null;
	if (/^https?:\/\//.test(path)) return path;
	return `${baseURL.replace(/\/+$/, "")}/media/${path.replace(/^\/+/, "")}`;
}

export function avatarSource(path?: string | null): ImageSourcePropType {
	const url = userImageUrl(path);
	return url ? { uri: url } : DEFAULT_AVATAR;
}

export function bannerSource(path?: string | null): ImageSourcePropType {
	const url = userImageUrl(path);
	return url ? { uri: url } : DEFAULT_BANNER;
}
