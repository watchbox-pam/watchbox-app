import { Redirect } from "expo-router";
import ImportMoviesOnboardingScreen from "@/src/screens/ImportMoviesOnboardingScreen";
import useSessionStore from "@/src/zustand/sessionStore";

export default function ImportMoviesRoute() {
	const isLoggedIn = useSessionStore((state) => state.isLoggedIn);

	if (!isLoggedIn) {
		return <Redirect href="/base" />;
	}

	return <ImportMoviesOnboardingScreen />;
}
