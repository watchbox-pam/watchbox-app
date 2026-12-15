import { useEffect } from "react";
import {
	Image,
	StyleProp,
	StyleSheet,
	Text,
	View,
	ViewStyle
} from "react-native";
import Animated, {
	Easing,
	cancelAnimation,
	useAnimatedStyle,
	useSharedValue,
	withDelay,
	withRepeat,
	withSequence,
	withTiming
} from "react-native-reanimated";

// Easings créés une seule fois, hors des composants : avec Reanimated 4, les créer
// dans des withTiming imbriqués (withRepeat / withSequence / withDelay) pose problème
const EASE_IN_OUT_SIN = Easing.inOut(Easing.sin);
const EASE_OUT_QUAD = Easing.out(Easing.quad);
const EASE_OUT_CUBIC = Easing.out(Easing.cubic);
const EASE_IN_OUT_CUBIC = Easing.inOut(Easing.cubic);

const ACCENT = "#E8262B";

type WatchboxLoaderProps = {
	// Taille du logo (la largeur de l'onde et de la barre en découle)
	size?: number;
	// Texte optionnel affiché sous la barre
	label?: string;
	// Couleur de l'onde et de la barre
	color?: string;
	style?: StyleProp<ViewStyle>;
	testID?: string;
};

/**
 * Indicateur de chargement aux couleurs de WatchBox : le même logo que l'écran
 * de lancement, qui « respire », avec une onde et une barre de progression.
 */
export default function WatchboxLoader({
	size = 64,
	label,
	color = ACCENT,
	style,
	testID
}: WatchboxLoaderProps) {
	const appear = useSharedValue(0);
	const pulse = useSharedValue(1);
	const ripple = useSharedValue(0);
	const barX = useSharedValue(0);

	const barWidth = Math.max(size * 1.4, 60);
	const segment = barWidth * 0.35;

	useEffect(() => {
		appear.value = withTiming(1, {
			duration: 300,
			easing: EASE_OUT_CUBIC
		});
		pulse.value = withRepeat(
			withSequence(
				withTiming(1.08, {
					duration: 650,
					easing: EASE_IN_OUT_SIN
				}),
				withTiming(1, {
					duration: 650,
					easing: EASE_IN_OUT_SIN
				})
			),
			-1
		);
		ripple.value = withDelay(
			150,
			withRepeat(
				withTiming(1, {
					duration: 1300,
					easing: EASE_OUT_QUAD
				}),
				-1
			)
		);
		barX.value = withRepeat(
			withTiming(1, {
				duration: 850,
				easing: EASE_IN_OUT_CUBIC
			}),
			-1,
			true
		);
		return () => {
			cancelAnimation(appear);
			cancelAnimation(pulse);
			cancelAnimation(ripple);
			cancelAnimation(barX);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const containerStyle = useAnimatedStyle(() => ({
		opacity: appear.value
	}));
	const logoStyle = useAnimatedStyle(() => ({
		transform: [{ scale: (0.8 + appear.value * 0.2) * pulse.value }]
	}));
	const rippleStyle = useAnimatedStyle(() => ({
		opacity: 0.5 * (1 - ripple.value),
		transform: [{ scale: 0.9 + ripple.value * 0.8 }]
	}));
	const barStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: barX.value * (barWidth - segment) }]
	}));

	return (
		<Animated.View
			style={[styles.container, containerStyle, style]}
			testID={testID}
			accessibilityRole="progressbar"
			accessibilityLabel={label ?? "Chargement"}>
			<View
				style={{
					width: size * 1.8,
					height: size * 1.8,
					alignItems: "center",
					justifyContent: "center"
				}}>
				<Animated.View
					style={[
						styles.ripple,
						{
							width: size * 1.3,
							height: size * 1.3,
							borderRadius: size,
							borderColor: color
						},
						rippleStyle
					]}
				/>
				<Animated.View style={logoStyle}>
					<Image
						source={require("@/src/assets/images/watchbox-logo.png")}
						style={{ width: size, height: size }}
						resizeMode="contain"
					/>
				</Animated.View>
			</View>
			<View style={[styles.barTrack, { width: barWidth }]}>
				<Animated.View
					style={[
						styles.barSegment,
						{ width: segment, backgroundColor: color },
						barStyle
					]}
				/>
			</View>
			{label ? <Text style={styles.label}>{label}</Text> : null}
		</Animated.View>
	);
}

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
		justifyContent: "center"
	},
	ripple: {
		position: "absolute",
		borderWidth: 2
	},
	barTrack: {
		height: 3,
		borderRadius: 2,
		marginTop: 8,
		overflow: "hidden",
		backgroundColor: "rgba(255, 255, 255, 0.15)"
	},
	barSegment: {
		height: "100%",
		borderRadius: 2
	},
	label: {
		marginTop: 14,
		color: "#FFFFFF",
		fontSize: 14,
		textAlign: "center",
		opacity: 0.85
	}
});
