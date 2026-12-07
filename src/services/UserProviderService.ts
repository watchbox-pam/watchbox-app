import { ApiHelper } from "@/src/utils/axios";
import Provider from "@/src/models/Provider";

type ProvidersResult = { success: boolean; data: Provider[] };

function isProvider(value: unknown): value is Provider {
	if (typeof value !== "object" || value === null) return false;
	const provider = value as Partial<Provider>;
	return typeof provider.id === "number" && typeof provider.name === "string";
}

function toResult(result: {
	success: boolean;
	data: unknown;
}): ProvidersResult {
	if (result.success && Array.isArray(result.data)) {
		return { success: true, data: result.data.filter(isProvider) };
	}
	return { success: false, data: [] };
}

/**
 * Plateformes de streaming enregistrées pour l'utilisateur connecté.
 */
export async function getMyProviders(): Promise<ProvidersResult> {
	return toResult(await ApiHelper.get("/users/me/providers"));
}

/**
 * Remplace toute la sélection de l'utilisateur (liste vide = aucune plateforme).
 */
export async function updateMyProviders(
	providerIds: number[]
): Promise<ProvidersResult> {
	return toResult(
		await ApiHelper.put("/users/me/providers", {
			provider_ids: providerIds
		})
	);
}
