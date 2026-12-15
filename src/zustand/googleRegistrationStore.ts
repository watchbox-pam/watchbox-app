import { create } from "zustand/react";
import { ExternalProvider } from "@/src/services/ExternalAuthService";

/**
 * Inscription en attente avec un compte Google ou Apple : les infos renvoyées par le backend
 * entre l'écran d'accueil et l'écran "Finaliser l'inscription".
 * Gardées en mémoire uniquement (le jeton expire au bout de 15 minutes).
 */
export type PendingExternalRegistration = {
	/** Fournisseur du compte (Google par défaut) : décide de la route d'inscription appelée */
	provider?: ExternalProvider;
	registrationToken: string;
	email: string;
	suggestedUsername: string;
};

// Nom historique
export type PendingGoogleRegistration = PendingExternalRegistration;

type GoogleRegistrationStore = {
	pending: PendingExternalRegistration | null;
	setPending: (pending: PendingExternalRegistration) => void;
	clear: () => void;
};

const useGoogleRegistrationStore = create<GoogleRegistrationStore>((set) => ({
	pending: null,
	setPending: (pending) => set({ pending }),
	clear: () => set({ pending: null })
}));

export default useGoogleRegistrationStore;
