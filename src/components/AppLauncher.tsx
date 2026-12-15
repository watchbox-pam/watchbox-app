import { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import Animated, {
	Easing,
	cancelAnimation,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withRepeat,
	withSequence,
	withSpring,
	withTiming
} from "react-native-reanimated";
import { useFonts } from "expo-font";
import { usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import useLauncherStore from "@/src/zustand/launcherStore";

// Easings créés une seule fois, hors des composants : avec Reanimated 4, les créer
// dans des withTiming imbriqués (withRepeat / withSequence / withDelay) pose problème
const EASE_IN_OUT_SIN = Easing.inOut(Easing.sin);
const EASE_OUT_QUAD = Easing.out(Easing.quad);
const EASE_OUT_CUBIC = Easing.out(Easing.cubic);
const EASE_IN_OUT_CUBIC = Easing.inOut(Easing.cubic);
const EASE_IN_CUBIC = Easing.in(Easing.cubic);
const EASE_IN_QUAD = Easing.in(Easing.quad);

// Durée minimale d'affichage : laisse le temps au bruitage d'atteindre son « impact »
const MIN_DURATION_MS = 1600;
// Sécurité : on ne bloque jamais l'utilisateur plus longtemps que ça
const MAX_DURATION_MS = 10000;
const EXIT_DURATION_MS = 450;
const LOGO_SIZE = 120;
const BAR_WIDTH = 140;
const BAR_SEGMENT = 50;

// Routes par lesquelles passe le démarrage normal (BaseScreen signale la fin du chargement).
// Toute autre route (lien profond, vérification du compte…) n'attend que les polices.
const STARTUP_ROUTES = ["/", "/base"];

function playLaunchSound() {
	try {
		// Ne coupe pas la musique de l'utilisateur et respecte le mode silencieux de l'iPhone
		setAudioModeAsync({
			playsInSilentMode: false,
			interruptionMode: "mixWithOthers"
		}).catch(() => {});
		const player = createAudioPlayer(
			require("@/src/assets/sounds/launch.wav")
		);
		player.volume = 0.6;
		player.play();
		// Libère le lecteur une fois le son terminé
		const sub = player.addListener("playbackStatusUpdate", (status) => {
			if (status.didJustFinish) {
				sub.remove();
				player.remove();
			}
		});
	} catch {
		// Pas de son (navigateur qui bloque la lecture auto, module absent…) : l'animation suffit
	}
}

/**
 * Écran de lancement animé, affiché par-dessus l'app tant qu'elle n'est pas prête.
 */
export default function AppLauncher() {
	const appReady = useLauncherStore((state) => state.appReady);
	const pathname = usePathname();
	const [fontsLoaded] = useFonts({
		Oswald: require("@/src/assets/fonts/Oswald-VariableFont_wght.ttf")
	});
	const [minElapsed, setMinElapsed] = useState(false);
	const [timedOut, setTimedOut] = useState(false);
	const [visible, setVisible] = useState(true);
	const exiting = useRef(false);

	const logoScale = useSharedValue(0.6);
	const logoOpacity = useSharedValue(0);
	const pulse = useSharedValue(1);
	const ripple = useSharedValue(0);
	const titleProgress = useSharedValue(0);
	const barX = useSharedValue(0);
	const screenOpacity = useSharedValue(1);

	useEffect(() => {
		playLaunchSound();

		// Le logo arrive en même temps que l'impact du son (~0,6 s)
		logoOpacity.value = withTiming(1, { duration: 450 });
		logoScale.value = withDelay(
			250,
			withSpring(1, { damping: 9, stiffness: 120 })
		);
		// Puis il « respire » doucement tant que l'app charge
		pulse.value = withDelay(
			900,
			withRepeat(
				withSequence(
					withTiming(1.06, {
						duration: 700,
						easing: EASE_IN_OUT_SIN
					}),
					withTiming(1, {
						duration: 700,
						easing: EASE_IN_OUT_SIN
					})
				),
				-1
			)
		);
		// Onde qui s'échappe du logo, en boucle
		ripple.value = withDelay(
			550,
			withRepeat(
				withTiming(1, {
					duration: 1400,
					easing: EASE_OUT_QUAD
				}),
				-1
			)
		);
		titleProgress.value = withDelay(
			600,
			withTiming(1, { duration: 500, easing: EASE_OUT_CUBIC })
		);
		// Barre de chargement indéterminée qui fait des allers-retours
		barX.value = withDelay(
			800,
			withRepeat(
				withTiming(1, {
					duration: 900,
					easing: EASE_IN_OUT_CUBIC
				}),
				-1,
				true
			)
		);

		const minTimer = setTimeout(() => setMinElapsed(true), MIN_DURATION_MS);
		const maxTimer = setTimeout(() => setTimedOut(true), MAX_DURATION_MS);
		return () => {
			clearTimeout(minTimer);
			clearTimeout(maxTimer);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const startedElsewhere = !STARTUP_ROUTES.includes(pathname);
	const ready = fontsLoaded && (appReady || startedElsewhere);

	useEffect(() => {
		if (exiting.current || !((ready && minElapsed) || timedOut)) return;
		exiting.current = true;

		// Sortie : le logo grossit et l'écran se fond dans l'app
		cancelAnimation(pulse);
		logoScale.value = withTiming(1.5, {
			duration: EXIT_DURATION_MS,
			easing: EASE_IN_CUBIC
		});
		screenOpacity.value = withTiming(0, {
			duration: EXIT_DURATION_MS,
			easing: EASE_IN_QUAD
		});
		const timer = setTimeout(() => setVisible(false), EXIT_DURATION_MS);
		return () => clearTimeout(timer);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ready, minElapsed, timedOut]);

	const screenStyle = useAnimatedStyle(() => ({
		opacity: screenOpacity.value
	}));
	const logoStyle = useAnimatedStyle(() => ({
		opacity: logoOpacity.value,
		transform: [{ scale: logoScale.value * pulse.value }]
	}));
	const rippleStyle = useAnimatedStyle(() => ({
		opacity: 0.5 * (1 - ripple.value),
		transform: [{ scale: 0.9 + ripple.value * 0.9 }]
	}));
	const titleStyle = useAnimatedStyle(() => ({
		opacity: titleProgress.value,
		transform: [{ translateY: (1 - titleProgress.value) * 16 }]
	}));
	const barStyle = useAnimatedStyle(() => ({
		opacity: titleProgress.value,
		transform: [{ translateX: barX.value * (BAR_WIDTH - BAR_SEGMENT) }]
	}));

	if (!visible) return null;

	return (
		<Animated.View
			style={[styles.container, screenStyle]}
			pointerEvents="auto"
			onLayout={() => {
				// Le splash natif s'efface : l'animation prend le relais sans coupure
				SplashScreen.hideAsync().catch(() => {});
			}}>
			<View style={styles.logoWrapper}>
				<Animated.View style={[styles.ripple, rippleStyle]} />
				<Animated.View style={logoStyle}>
					<Image
						source={require("@/src/assets/images/watchbox-logo.png")}
						style={styles.logo}
						resizeMode="contain"
					/>
				</Animated.View>
			</View>
			{fontsLoaded && (
				<Animated.Text style={[styles.title, titleStyle]}>
					WatchBox
				</Animated.Text>
			)}
			<View style={styles.barTrack}>
				<Animated.View style={[styles.barSegment, barStyle]} />
			</View>
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	container: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "#102A4C",
		alignItems: "center",
		justifyContent: "center",
		zIndex: 9999,
		elevation: 9999
	},
	logoWrapper: {
		width: LOGO_SIZE * 2,
		height: LOGO_SIZE * 2,
		alignItems: "center",
		justifyContent: "center"
	},
	ripple: {
		position: "absolute",
		width: LOGO_SIZE * 1.3,
		height: LOGO_SIZE * 1.3,
		borderRadius: LOGO_SIZE,
		borderWidth: 2,
		borderColor: "#E8262B"
	},
	logo: {
		width: LOGO_SIZE,
		height: LOGO_SIZE
	},
	title: {
		fontFamily: "Oswald",
		fontSize: 40,
		color: "#FFFFFF",
		letterSpacing: 2,
		marginTop: 4
	},
	barTrack: {
		width: BAR_WIDTH,
		height: 3,
		borderRadius: 2,
		marginTop: 24,
		overflow: "hidden",
		backgroundColor: "rgba(255, 255, 255, 0.15)"
	},
	barSegment: {
		width: BAR_SEGMENT,
		height: "100%",
		borderRadius: 2,
		backgroundColor: "#E8262B"
	}
});
