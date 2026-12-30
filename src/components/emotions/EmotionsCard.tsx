import { ImageBackground, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import styles from "@/src/styles/EmotionCardStyle";
import Emotion from "@/src/models/Emotion";

interface EmotionCardProps {
	emotion: Emotion;
	onPress: (emotion: Emotion) => void;
	isSelected?: boolean;
}

// Icône et courte description de chaque ambiance (refonte)
const DETAILS: Record<
	string,
	{ icon: keyof typeof Ionicons.glyphMap; hint: string }
> = {
	rire: { icon: "happy-outline", hint: "Comédies, feel-good" },
	frisson: { icon: "skull-outline", hint: "Horreur, angoisse" },
	adrenaline: { icon: "flash-outline", hint: "Action, suspense" },
	romantisme: { icon: "heart-outline", hint: "Histoires d'amour" },
	emerveillement: { icon: "sparkles-outline", hint: "Fantastique, aventure" },
	nostalgie: { icon: "time-outline", hint: "Les classiques" },
	reflexion: { icon: "bulb-outline", hint: "Films qui font penser" },
	melancolie: { icon: "rainy-outline", hint: "Drames émouvants" }
};

export default function EmotionCard({
	emotion,
	onPress,
	isSelected = false
}: EmotionCardProps) {
	const details = DETAILS[emotion.value] ?? {
		icon: "film-outline" as const,
		hint: ""
	};
	return (
		<TouchableOpacity
			style={[styles.card, isSelected && styles.selectedCard]}
			onPress={() => onPress(emotion)}
			activeOpacity={0.7}
			accessibilityRole="button"
			accessibilityState={{ selected: isSelected }}>
			<ImageBackground
				source={emotion.image}
				style={styles.imageBackground}
				imageStyle={styles.image}>
				{/* Dégradé de la couleur de l'émotion + bas assombri pour lire le texte */}
				<LinearGradient
					colors={[
						emotion.gradient[0] + "00",
						emotion.gradient[1] + "60",
						"rgba(10,30,56,0.92)"
					]}
					locations={[0, 0.45, 1]}
					style={styles.gradient}>
					<View
						style={[
							styles.iconDot,
							isSelected && styles.iconDotSelected
						]}>
						<Ionicons
							name={details.icon}
							size={18}
							color="#FFFFFF"
						/>
					</View>
					<View>
						<Text
							style={styles.title}
							numberOfLines={1}
							adjustsFontSizeToFit>
							{emotion.label}
						</Text>
						{details.hint ? (
							<Text style={styles.hint} numberOfLines={1}>
								{details.hint}
							</Text>
						) : null}
					</View>
				</LinearGradient>
			</ImageBackground>
		</TouchableOpacity>
	);
}
