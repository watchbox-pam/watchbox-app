import { Href } from "expo-router";

export const ONBOARDING_START_ROUTE: Href = "/onboarding/providers";

/**
 * Où envoyer l'utilisateur juste après sa connexion.
 * - false : onboarding pas encore fait → parcours d'onboarding (plateformes → import → swipe)
 * - true : accueil
 * - undefined ou null : `fallback` (par défaut l'accueil). undefined = backend sans onboarding
 *   (ancienne version), null = statut inconnu (réseau) : on ne bloque jamais l'accès à l'app.
 */
export function routeAfterLogin(
	onboardingCompleted?: boolean | null,
	fallback: Href = "/"
): Href {
	if (onboardingCompleted === false) return ONBOARDING_START_ROUTE;
	if (onboardingCompleted === true) return "/";
	return fallback;
}
