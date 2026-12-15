import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { Platform } from "react-native";
import { ApiHelper } from "@/src/utils/axios";
import {
	completeExternalRegistration,
	errorMessage,
	ExternalAuthResponse,
	ExternalSignInResult,
	handleAuthResponse
} from "@/src/services/ExternalAuthService";

/**
 * « Se connecter avec Apple » : iPhone uniquement (iOS 13+).
 * Sur Android, Apple impose une connexion par page web, non mise en place (peu d'utilisateurs concernés).
 */
export async function isAppleSignInAvailable(): Promise<boolean> {
	if (Platform.OS !== "ios") return false;
	try {
		return await AppleAuthentication.isAvailableAsync();
	} catch {
		return false;
	}
}

/**
 * Nonce : valeur aléatoire à usage unique. Apple reçoit son SHA-256 et l'inscrit dans le jeton,
 * le backend reçoit la valeur brute et vérifie la correspondance : un jeton intercepté ne peut pas être rejoué.
 */
async function createNonce() {
	const rawNonce = `${Crypto.randomUUID()}${Crypto.randomUUID()}`;
	const hashedNonce = await Crypto.digestStringAsync(
		Crypto.CryptoDigestAlgorithm.SHA256,
		rawNonce
	);
	return { rawNonce, hashedNonce };
}

function isCancellation(error: unknown) {
	return (
		typeof error === "object" &&
		error !== null &&
		(error as { code?: unknown }).code === "ERR_REQUEST_CANCELED"
	);
}

/**
 * Étape 1 : ouvre la fenêtre Apple, puis envoie le jeton obtenu au backend.
 */
export async function signInWithApple(): Promise<ExternalSignInResult> {
	if (!(await isAppleSignInAvailable())) {
		return {
			status: "error",
			message: "La connexion avec Apple n'est disponible que sur iPhone"
		};
	}

	try {
		const { rawNonce, hashedNonce } = await createNonce();
		const credential = await AppleAuthentication.signInAsync({
			requestedScopes: [
				AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
				AppleAuthentication.AppleAuthenticationScope.EMAIL
			],
			nonce: hashedNonce
		});

		if (!credential.identityToken) {
			return {
				status: "error",
				message: "Apple n'a pas renvoyé de jeton d'identification"
			};
		}

		const result = await ApiHelper.post("/users/auth/apple", {
			identity_token: credential.identityToken,
			nonce: rawNonce,
			// Apple ne donne le prénom qu'à la toute première connexion : sert à proposer un pseudo
			given_name: credential.fullName?.givenName ?? null,
			// Code à usage unique (5 min) : le backend l'échange pour pouvoir révoquer le lien
			// avec Apple quand l'utilisateur supprime son compte (exigence d'Apple)
			authorization_code: credential.authorizationCode ?? null
		});

		if (!result.success) {
			return {
				status: "error",
				message: errorMessage(
					result.data,
					"La connexion avec Apple a échoué"
				)
			};
		}

		return await handleAuthResponse(result.data as ExternalAuthResponse);
	} catch (error) {
		if (isCancellation(error)) {
			return { status: "cancelled" };
		}
		console.error("[APPLE AUTH] Erreur :", error);
		return {
			status: "error",
			message: "La connexion avec Apple a échoué, veuillez réessayer"
		};
	}
}

/**
 * Étape 2 (nouveau compte) : envoie le pseudo, la date de naissance et le pays.
 */
export function completeAppleRegistration(params: {
	registrationToken: string;
	username: string;
	birthdate: Date;
	country: string;
}): Promise<ExternalSignInResult> {
	return completeExternalRegistration("apple", params);
}
