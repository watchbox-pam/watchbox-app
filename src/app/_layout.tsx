import { Slot } from "expo-router";
import { AppState, Platform, StatusBar } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { PaperProvider } from "react-native-paper";
import styles from "@/src/styles/LayoutStyle";
import { useCallback, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";
import * as NavigationBar from "expo-navigation-bar";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/src/utils/toastConfig";
import * as SplashScreen from "expo-splash-screen";
import AppLauncher from "@/src/components/common/AppLauncher";

// Le splash natif reste affiché jusqu’à ce que l’animation de lancement soit prête
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ fade: true, duration: 200 });

const STATUS_BAR_BG = "#0A1E38"; // barre du haut

async function applyImmersiveAndroid() {
	if (Platform.OS !== "android") return;
	await NavigationBar.setVisibilityAsync("hidden");
	await NavigationBar.setButtonStyleAsync("light");
}

export default function Root() {
	useEffect(() => {
		applyImmersiveAndroid();
	}, []);

	useFocusEffect(
		useCallback(() => {
			applyImmersiveAndroid();
		}, [])
	);

	useEffect(() => {
		if (Platform.OS !== "android") return;

		const sub = AppState.addEventListener("change", (state) => {
			if (state === "active") {
				applyImmersiveAndroid();
			}
		});

		return () => sub.remove();
	}, []);

	return (
		<SafeAreaProvider>
			<PaperProvider>
				<StatusBar
					translucent={false}
					backgroundColor={STATUS_BAR_BG}
					barStyle="light-content"
				/>
				<SafeAreaView style={[styles.layout]} edges={["top"]}>
					<Slot />
				</SafeAreaView>
			</PaperProvider>
			<Toast position={"top"} topOffset={75} config={toastConfig} />
			<AppLauncher />
		</SafeAreaProvider>
	);
}
