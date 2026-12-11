import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "@/src/styles/MediaTypeSwitchStyle";

export type MediaType = "movie" | "tv";

// Icons to save room in the header; the label is read by screen readers
const OPTIONS: {
	value: MediaType;
	icon: keyof typeof Ionicons.glyphMap;
	label: string;
}[] = [
	{ value: "movie", icon: "film", label: "Films" },
	{ value: "tv", icon: "tv", label: "Séries" }
];

// Films / Séries switch at the top of the home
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
						hitSlop={6}
						style={[styles.option, selected && styles.selected]}
						onPress={() => onChange(option.value)}>
						<Ionicons
							name={option.icon}
							size={22}
							color={selected ? "#FFFFFF" : "#4a6a8a"}
						/>
					</Pressable>
				);
			})}
		</View>
	);
}
