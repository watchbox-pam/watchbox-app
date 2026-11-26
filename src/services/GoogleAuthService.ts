import {
	GoogleSignin,
	isErrorWithCode,
	isSuccessResponse,
	statusCodes
} from "@react-native-google-signin/google-signin";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { ApiHelper } from "@/src/utils/axios";
import { formatLocalDate } from "@/src/utils/date";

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

export type GoogleSession = {
	id: string;
	username: string;
	token: string;
};

export type GoogleSignInResult =
	// Compte connu : l'utilisateur est connecté, la session est enregistrée
	| {
			status: "logged_in";
			session: GoogleSession;
			/** Absent si le backend ne gère pas encore l'onboarding */
			onboardingCompleted?: boolean;
	  }
	// Nouveau compte : il faut afficher l'écran "Finaliser l'inscription"
	| {
			status: "registration_required";
			registrationToken: string;
			email: string;
			suggestedUsername: string;
	  }
	// Jeton d'inscription expiré (15 min) : il faut recommencer avec Google
	| { status: "registration_expired"; message: string }
	// L'utilisateur a fermé la fenêtre Google : rien à afficher
	| { status: "cancelled" }
	| { status: "error"; message: string };

/** Réponses du backend (POST /users/auth/google et /users/auth/google/register) */
type LoggedInResponse = {
	status: "logged_in";
	user_id: string;
	username: string;
	token: string;
	/** Absent si le backend ne gère pas encore l'onboarding */
	onboarding_completed?: boolean;
};

type RegistrationRequiredResponse = {
	status: "registration_required";
	registration_token: string;
	email: string;
	suggested_username: string;
};

type GoogleAuthResponse = LoggedInResponse | RegistrationRequiredResponse;

let isConfigured = false;

function configureGoogleSignIn() {
	if (isConfigured) return;
	GoogleSignin.configure({ webClientId, iosClientId });
	isConfigured = true;
}

/**
 * Enregistre la session exactement comme la connexion classique (LoginService) :
 * au prochain démarrage, checkLogin() la retrouve et l'utilisateur reste connecté.
 */
async function storeSession(session: GoogleSession) {
	if (Platform.OS === "ios" || Platform.OS === "android") {
		await SecureStore.setItemAsync("id", session.id);
		await SecureStore.setItemAsync("identifier", session.username);
		await SecureStore.setItemAsync("token", JSON.stringify(session.token));
	} else {
		localStorage.setItem("id", session.id);
		localStorage.setItem("identifier", session.username);
		localStorage.setItem("token", JSON.stringify(session.token));
	}
}

function errorMessage(data: unknown, fallback: string) {
	return typeof data === "string" && data ? data : fallback;
}

/**
 * Transforme la réponse "logged_in" du backend en session et l'enregistre.
 */
async function saveLoggedInResponse(
	data: LoggedInResponse
): Promise<GoogleSignInResult> {
	const session: GoogleSession = {
		id: data.user_id,
		username: data.username,
		token: data.token
	};
	await storeSession(session);
	return {
		status: "logged_in",
		session,
		onboardingCompleted: data.onboarding_completed
	};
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

		const data = result.data as GoogleAuthResponse;
		if (data.status === "registration_required") {
			return {
				status: "registration_required",
				registrationToken: data.registration_token,
				email: data.email,
				suggestedUsername: data.suggested_username
			};
		}

		return await saveLoggedInResponse(data);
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
 * Le backend crée le compte puis renvoie la session.
 */
export async function completeGoogleRegistration(params: {
	registrationToken: string;
	username: string;
	birthdate: Date;
	country: string;
}): Promise<GoogleSignInResult> {
	try {
		const result = await ApiHelper.post("/users/auth/google/register", {
			registration_token: params.registrationToken,
			username: params.username.trim(),
			// AAAA-MM-JJ en heure locale (le sélecteur renvoie minuit, heure locale)
			birthdate: formatLocalDate(params.birthdate),
			country: params.country
		});

		if (!result.success) {
			// 401 = jeton d'inscription invalide ou expiré (voir watchbox-back, /users/auth/google/register)
			if (result.status === 401) {
				return {
					status: "registration_expired",
					message: errorMessage(
						result.data,
						"Le délai d'inscription a expiré, recommencez avec Google"
					)
				};
			}
			return {
				status: "error",
				message: errorMessage(
					result.data,
					"La création du compte a échoué"
				)
			};
		}

		return await saveLoggedInResponse(result.data as LoggedInResponse);
	} catch (error) {
		console.error("[GOOGLE AUTH] Erreur inscription :", error);
		return {
			status: "error",
			message: "La création du compte a échoué, veuillez réessayer"
		};
	}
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
