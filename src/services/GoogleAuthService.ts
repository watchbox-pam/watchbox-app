import { Platform, TurboModuleRegistry } from "react-native";
import { ApiHelper } from "@/src/utils/axios";
import {
	completeExternalRegistration,
	errorMessage,
	ExternalAuthResponse,
	ExternalSession,
	ExternalSignInResult,
	handleAuthResponse
} from "@/src/services/ExternalAuthService";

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

type GoogleSigninModule =
	typeof import("@react-native-google-signin/google-signin");

/**
 * Google Sign-In est un module natif absent d'Expo Go : un import classique ferait
 * planter toute l'app au démarrage. On le charge donc à la demande, et on renvoie
 * null s'il est absent (Expo Go) ; il fonctionne normalement en dev build / prod.
 */
function loadGoogleSignin(): GoogleSigninModule | null {
	// get (et non getEnforcing) renvoie null sans planter si le module natif est absent
	if (!TurboModuleRegistry.get("RNGoogleSignin")) return null;
	try {
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		return require("@react-native-google-signin/google-signin");
	} catch {
		return null;
	}
}

const EXPO_GO_MESSAGE =
	"La connexion avec Google n'est pas disponible dans Expo Go (il faut un development build)";

// Noms historiques, conservés pour les écrans qui les utilisent
export type GoogleSession = ExternalSession;
export type GoogleSignInResult = ExternalSignInResult;

let isConfigured = false;

// Une étape native qui ne répond jamais (fenêtre Google qui ne s'ouvre pas) ne doit pas
// laisser le bouton tourner indéfiniment : on abandonne en indiquant l'étape bloquée.
const GOOGLE_STEP_TIMEOUT_MS = 20000;

function withTimeout<T>(promise: Promise<T>, step: string): Promise<T> {
	return new Promise<T>((resolve, reject) => {
		const timer = setTimeout(() => {
			console.warn(
				`[GOOGLE AUTH] Bloqué à l'étape « ${step} » (pas de réponse en 20 s)`
			);
			reject(new Error(`Google : pas de réponse (${step})`));
		}, GOOGLE_STEP_TIMEOUT_MS);
		promise.then(
			(value) => {
				clearTimeout(timer);
				resolve(value);
			},
			(error) => {
				clearTimeout(timer);
				reject(error);
			}
		);
	});
}

function configureGoogleSignIn(googleSignin: GoogleSigninModule) {
	if (isConfigured) return;
	googleSignin.GoogleSignin.configure({ webClientId, iosClientId });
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

	const googleSignin = loadGoogleSignin();
	if (!googleSignin) {
		return { status: "error", message: EXPO_GO_MESSAGE };
	}
	const { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } =
		googleSignin;

	try {
		configureGoogleSignIn(googleSignin);
		// Google Play Services n'existe que sur Android
		if (Platform.OS === "android") {
			await withTimeout(
				GoogleSignin.hasPlayServices({
					showPlayServicesUpdateDialog: true
				}),
				"services Google Play"
			);
		}

		const response = await withTimeout(
			GoogleSignin.signIn(),
			"fenêtre de connexion Google"
		);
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

	// Module natif absent (Expo Go) : personne n'a pu se connecter avec Google
	const googleSignin = loadGoogleSignin();
	if (!googleSignin) return;

	try {
		configureGoogleSignIn(googleSignin);
		const { GoogleSignin } = googleSignin;
		if (GoogleSignin.hasPreviousSignIn()) {
			await GoogleSignin.signOut();
		}
	} catch (error) {
		console.warn("[GOOGLE AUTH] Déconnexion Google impossible :", error);
	}
}
