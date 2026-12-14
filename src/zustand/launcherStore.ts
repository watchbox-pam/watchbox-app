import { create } from "zustand/react";

export type LauncherStore = {
	// Passe à true quand l'app a fini de démarrer (session vérifiée, redirection faite)
	appReady: boolean;
	setAppReady: () => void;
};

const useLauncherStore = create<LauncherStore>((set) => ({
	appReady: false,
	setAppReady: () => set({ appReady: true })
}));

export default useLauncherStore;
