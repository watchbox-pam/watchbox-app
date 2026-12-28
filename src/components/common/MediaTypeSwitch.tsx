import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "@/src/styles/MediaTypeSwitchStyle";

export type MediaType = "movie" | "tv";

const OPTIONS: {
	value: MediaType;
	icon: keyof typeof Ionicons.glyphMap;
	label: string;
}[] = [
	{ value: "movie", icon: "film-outline", label: "Films" },
	{ value: "tv", icon: "tv-outline", label: "Séries" }
];

// Sélecteur Films / Séries pleine largeur ; l'option active a un contour rouge
export default function MediaTypeSwitch({
	value,
	onChange
}: {
	value: MediaType;
	onChange: (value: MediaType) => void;
}) {
	return (
		<View style={styles.container} accessibilityRole="tablist">
			{OPTIONS.map((option) => {
				const selected = option.value === value;
				return (
					<Pressable
						key={option.value}
						testID={`media-switch-${option.value}`}
						accessibilityRole="tab"
						accessibilityLabel={option.label}
						accessibilityState={{ selected }}
						style={[styles.option, selected && styles.optionActive]}
						onPress={() => onChange(option.value)}>
						<Ionicons
							name={option.icon}
							size={18}
							color="#FFFFFF"
						/>
						<Text style={styles.label}>{option.label}</Text>
					</Pressable>
				);
			})}
		</View>
	);
}
