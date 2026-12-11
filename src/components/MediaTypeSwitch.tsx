import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
	interpolateColor,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import styles, { OPTION_WIDTH } from "@/src/styles/MediaTypeSwitchStyle";

export type MediaType = "movie" | "tv";

const AnimatedIonicons = Animated.createAnimatedComponent(Ionicons);

const ACTIVE_COLOR = "#FFFFFF";
const INACTIVE_COLOR = "#4a6a8a";
const DURATION = 220;

// Icons to save room in the header; the label is read by screen readers
const OPTIONS: {
	value: MediaType;
	icon: keyof typeof Ionicons.glyphMap;
	label: string;
}[] = [
	{ value: "movie", icon: "film", label: "Films" },
	{ value: "tv", icon: "tv", label: "Séries" }
];

function SwitchIcon({
	icon,
	index,
	position
}: {
	icon: keyof typeof Ionicons.glyphMap;
	index: number;
	position: { value: number };
}) {
	// 1 when the pill is on this icon, 0 when it is on the other one
	const iconStyle = useAnimatedStyle(() => ({
		color: interpolateColor(
			1 - Math.abs(position.value - index),
			[0, 1],
			[INACTIVE_COLOR, ACTIVE_COLOR]
		)
	}));
	return <AnimatedIonicons name={icon} size={22} style={iconStyle} />;
}

// Films / Séries switch at the top of the home, with a sliding pill
export default function MediaTypeSwitch({
	value,
	onChange
}: {
	value: MediaType;
	onChange: (value: MediaType) => void;
}) {
	const selectedIndex = OPTIONS.findIndex((o) => o.value === value);
	const position = useSharedValue(selectedIndex);

	useEffect(() => {
		position.value = withTiming(selectedIndex, { duration: DURATION });
	}, [selectedIndex, position]);

	const pillStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: position.value * OPTION_WIDTH }]
	}));

	return (
		<View style={styles.container} accessibilityRole="tablist">
			<Animated.View style={[styles.pill, pillStyle]} />
			{OPTIONS.map((option, index) => {
				const selected = option.value === value;
				return (
					<Pressable
						key={option.value}
						testID={`media-switch-${option.value}`}
						accessibilityRole="tab"
						accessibilityLabel={option.label}
						accessibilityState={{ selected }}
						hitSlop={6}
						style={styles.option}
						onPress={() => onChange(option.value)}>
						<SwitchIcon
							icon={option.icon}
							index={index}
							position={position}
						/>
					</Pressable>
				);
			})}
		</View>
	);
}
