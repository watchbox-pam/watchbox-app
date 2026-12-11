import {
	GoogleSignin,
	isErrorWithCode,
	isSuccessResponse,
	statusCodes
} from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";
import { ApiHelper } from "@/src/utils/axios";
import {
	completeExternalRegistration,
	errorMessage,
	ExternalAuthResponse,
	ExternalSession,
	ExternalSignInResult,
	handleAuthResponse
} from "@/src/services/externalAuth";

/**
 * Client ID OAuth Google de type "Application Web".
 * Google l'inscrit comme destinataire (audience) du jeton,
 * et le backend vérifie qu'il correspond à GOOGLE_CLIENT_IDS.
 */
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/**
 * Client ID OAuth Google de type "iOS" (bundle com.watchbox.watchbox).
 * Sur iPhone, c'est lui qui ouvre la fenêtre Google ; le jeton reste adressé au Client ID Web.
 * Son "URL scheme" (ID inversé) est déclaré dans app.json (plugin google-signin).
 */
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

export const isGoogleSignInAvailable =
	Platform.OS === "android" || Platform.OS === "ios";

// Noms historiques, conservés pour les écrans qui les utilisent
export type GoogleSession = ExternalSession;
export type GoogleSignInResult = ExternalSignInResult;

let isConfigured = false;

function configureGoogleSignIn() {
	if (isConfigured) return;
	GoogleSignin.configure({ webClientId, iosClientId });
	isConfigured = true;
}

/**
 * Étape 1 : ouvre la fenêtre Google, puis envoie le jeton obtenu au backend.
 */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
	if (!isGoogleSignInAvailable) {
		return {
			status: "error",
			message:
				"La connexion avec Google n'est pas encore disponible sur cet appareil"
		};
	}

	if (!webClientId || (Platform.OS === "ios" && !iosClientId)) {
		console.error(
			"[GOOGLE AUTH] EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (et EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID sur iOS) manquant dans le .env"
		);
		return {
			status: "error",
			message: "La connexion avec Google n'est pas configurée"
		};
	}

	try {
		configureGoogleSignIn();
		// Google Play Services n'existe que sur Android
		if (Platform.OS === "android") {
			await GoogleSignin.hasPlayServices({
				showPlayServicesUpdateDialog: true
			});
		}

		const response = await GoogleSignin.signIn();
		if (!isSuccessResponse(response)) {
			return { status: "cancelled" };
		}

		const idToken = response.data.idToken;
		if (!idToken) {
			return {
				status: "error",
				message: "Google n'a pas renvoyé de jeton d'identification"
			};
		}

		const result = await ApiHelper.post("/users/auth/google", {
			id_token: idToken
		});

		if (!result.success) {
			// Déconnecte le compte Google pour pouvoir en choisir un autre au prochain essai
			await signOutFromGoogle();
			return {
				status: "error",
				message: errorMessage(
					result.data,
					"La connexion avec Google a échoué"
				)
			};
		}

		return await handleAuthResponse(result.data as ExternalAuthResponse);
	} catch (error) {
		if (isErrorWithCode(error)) {
			switch (error.code) {
				case statusCodes.SIGN_IN_CANCELLED:
				case statusCodes.IN_PROGRESS:
					return { status: "cancelled" };
				case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
					return {
						status: "error",
						message:
							"Les services Google Play sont indisponibles ou doivent être mis à jour"
					};
			}
		}
		console.error("[GOOGLE AUTH] Erreur :", error);
		return {
			status: "error",
			message: "La connexion avec Google a échoué, veuillez réessayer"
		};
	}
}

/**
 * Étape 2 (nouveau compte) : envoie le pseudo, la date de naissance et le pays.
 */
export function completeGoogleRegistration(params: {
	registrationToken: string;
	username: string;
	birthdate: Date;
	country: string;
}): Promise<GoogleSignInResult> {
	return completeExternalRegistration("google", params);
}

/**
 * Déconnecte le compte Google sur l'appareil (à appeler à la déconnexion Watchbox),
 * pour que l'utilisateur puisse choisir un autre compte la fois suivante.
 * Sans effet s'il ne s'était pas connecté avec Google.
 */
export async function signOutFromGoogle() {
	if (!isGoogleSignInAvailable || !webClientId) return;

	try {
		configureGoogleSignIn();
		if (GoogleSignin.hasPreviousSignIn()) {
			await GoogleSignin.signOut();
		}
	} catch (error) {
		console.warn("[GOOGLE AUTH] Déconnexion Google impossible :", error);
	}
}
