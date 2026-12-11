import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { ApiHelper } from "@/src/utils/axios";
import { formatLocalDate } from "@/src/utils/date";

/**
 * Partie commune aux connexions avec un compte externe (Google, Apple) :
 * session, réponses du backend et fin d'inscription.
 */

export type ExternalProvider = "google" | "apple";

export const PROVIDER_LABELS: Record<ExternalProvider, string> = {
	google: "Google",
	apple: "Apple"
};

export type ExternalSession = {
	id: string;
	username: string;
	token: string;
};

export type ExternalSignInResult =
	// Compte connu : l'utilisateur est connecté, la session est enregistrée
	| {
			status: "logged_in";
			session: ExternalSession;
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
	// Jeton d'inscription expiré (15 min) : il faut recommencer avec le fournisseur
	| { status: "registration_expired"; message: string }
	// L'utilisateur a fermé la fenêtre du fournisseur : rien à afficher
	| { status: "cancelled" }
	| { status: "error"; message: string };

/** Réponses du backend (POST /users/auth/{google|apple} et .../register) */
export type LoggedInResponse = {
	status: "logged_in";
	user_id: string;
	username: string;
	token: string;
	/** Absent si le backend ne gère pas encore l'onboarding */
	onboarding_completed?: boolean;
};

export type RegistrationRequiredResponse = {
	status: "registration_required";
	registration_token: string;
	email: string;
	suggested_username: string;
};

export type ExternalAuthResponse =
	| LoggedInResponse
	| RegistrationRequiredResponse;

/**
 * Enregistre la session exactement comme la connexion classique (LoginService) :
 * au prochain démarrage, checkLogin() la retrouve et l'utilisateur reste connecté.
 */
export async function storeSession(session: ExternalSession) {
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

export function errorMessage(data: unknown, fallback: string) {
	return typeof data === "string" && data ? data : fallback;
}

/**
 * Transforme la réponse "logged_in" du backend en session et l'enregistre.
 */
export async function saveLoggedInResponse(
	data: LoggedInResponse
): Promise<ExternalSignInResult> {
	const session: ExternalSession = {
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
 * Réponse de POST /users/auth/{google|apple} : connexion ou inscription à terminer.
 */
export async function handleAuthResponse(
	data: ExternalAuthResponse
): Promise<ExternalSignInResult> {
	if (data.status === "registration_required") {
		return {
			status: "registration_required",
			registrationToken: data.registration_token,
			email: data.email,
			suggestedUsername: data.suggested_username
		};
	}
	return saveLoggedInResponse(data);
}

/**
 * Étape 2 (nouveau compte) : envoie le pseudo, la date de naissance et le pays.
 * Le backend crée le compte puis renvoie la session.
 */
export async function completeExternalRegistration(
	provider: ExternalProvider,
	params: {
		registrationToken: string;
		username: string;
		birthdate: Date;
		country: string;
	}
): Promise<ExternalSignInResult> {
	const label = PROVIDER_LABELS[provider];
	try {
		const result = await ApiHelper.post(
			`/users/auth/${provider}/register`,
			{
				registration_token: params.registrationToken,
				username: params.username.trim(),
				// AAAA-MM-JJ en heure locale (le sélecteur renvoie minuit, heure locale)
				birthdate: formatLocalDate(params.birthdate),
				country: params.country
			}
		);

		if (!result.success) {
			// 401 = jeton d'inscription invalide ou expiré (voir watchbox-back, /users/auth/.../register)
			if (result.status === 401) {
				return {
					status: "registration_expired",
					message: errorMessage(
						result.data,
						`Le délai d'inscription a expiré, recommencez avec ${label}`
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
		console.error(
			`[${label.toUpperCase()} AUTH] Erreur inscription :`,
			error
		);
		return {
			status: "error",
			message: "La création du compte a échoué, veuillez réessayer"
		};
	}
}
