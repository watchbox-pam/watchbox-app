import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ComponentProps, useRef } from "react";
import { PanResponder, View, StyleSheet } from "react-native";
import Animated, {
	useSharedValue,
	useAnimatedStyle,
	withSpring,
	withSequence
} from "react-native-reanimated";
import StyledText from "@/src/components/StyledText";

type MaterialIconsName = ComponentProps<typeof MaterialIcons>["name"];

const DEFAULT_STAR_SIZE = 22;

const ACCENT = "#E8173A";
const STAR_ACTIVE = "#FFFFFF";
const STAR_INACTIVE = "#2A3A5C";

function getRatingFromX(x: number, totalWidth: number): number {
	const clamped = Math.max(0, Math.min(x, totalWidth));
	const raw = (clamped / totalWidth) * 5;
	return Math.max(0.5, Math.round(raw * 2) / 2);
}

function getStarIcon(
	starIndex: number,
	value: number | null
): MaterialIconsName {
	if (value === null) return "star-outline";
	if (value >= starIndex) return "star";
	if (value >= starIndex - 0.5) return "star-half";
	return "star-outline";
}

type StarsRatingsProps = {
	value: number | null;
	onChange: (value: number) => void;
	// Taille d'une étoile en px (22 par défaut)
	size?: number;
	// Encadré avec bordure et fond (true par défaut)
	bordered?: boolean;
};

export default function StarsRatings({
	value,
	onChange,
	size = DEFAULT_STAR_SIZE,
	bordered = true
}: StarsRatingsProps) {
	const gap = Math.round(size / 5);
	const totalWidth = size * 5 + gap * 4;
	// Ref pour que le PanResponder (créé une seule fois) lise toujours la largeur à jour
	const totalWidthRef = useRef(totalWidth);
	totalWidthRef.current = totalWidth;

	// Position X des étoiles à l'écran (pageX des événements tactiles est relatif à l'écran)
	const containerX = useRef<number>(0);
	const starsRef = useRef<View>(null);
	const scroreScale = useSharedValue(1);

	const handleChange = (newValue: number) => {
		if (newValue !== value) {
			scroreScale.value = withSequence(
				withSpring(1.2, { damping: 4 }),
				withSpring(1, { damping: 6 })
			);
		}
		onChange(newValue);
	};

	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: () => true,
			onPanResponderGrant: (e) => {
				// Mesure la position réelle des étoiles à l'écran au moment du toucher
				const pageX = e.nativeEvent.pageX;
				starsRef.current?.measure((_x, _y, _w, _h, starsPageX) => {
					containerX.current = starsPageX;
					handleChange(
						getRatingFromX(
							pageX - containerX.current,
							totalWidthRef.current
						)
					);
				});
			},
			onPanResponderMove: (e) => {
				handleChange(
					getRatingFromX(
						e.nativeEvent.pageX - containerX.current,
						totalWidthRef.current
					)
				);
			}
		})
	).current;

	return (
		<View style={styles.container}>
			<View style={[styles.row, bordered && styles.rowBordered]}>
				<View
					ref={starsRef}
					style={[styles.stars, { gap, width: totalWidth }]}
					{...panResponder.panHandlers}>
					{[1, 2, 3, 4, 5].map((star) => (
						<MaterialIcons
							key={star}
							name={getStarIcon(star, value)}
							size={size}
							color={
								value !== null && value >= star - 0.5
									? STAR_ACTIVE
									: STAR_INACTIVE
							}
						/>
					))}
				</View>
				{bordered && <View style={styles.separator} />}
				<View style={styles.scoreBlock}>
					<StyledText style={styles.scoreNumber}>
						{value ?? ""}
					</StyledText>
					<StyledText style={styles.scoreMax}>/5</StyledText>
				</View>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		alignItems: "flex-start",
		gap: 8
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10
	},
	rowBordered: {
		backgroundColor: "#0F1E3C",
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "#4a6a8a",
		paddingHorizontal: 12,
		paddingVertical: 8
	},
	stars: {
		flexDirection: "row"
	},
	separator: {
		width: 1,
		height: 18,
		backgroundColor: "#4a6a8a"
	},
	scoreBlock: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 2
	},
	scoreNumber: {
		fontSize: 18,
		fontWeight: "800",
		color: "#fff",
		letterSpacing: -0.5,
		lineHeight: 22,
		width: 28,
		textAlign: "center"
	},
	scoreMax: {
		fontSize: 11,
		color: "#4a6a8a",
		fontWeight: "600",
		paddingBottom: 1
	},
	labelPill: {
		backgroundColor: ACCENT,
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 20
	},
	labelText: {
		color: "#fff",
		fontSize: 10,
		fontWeight: "700",
		textTransform: "uppercase",
		letterSpacing: 0.8
	}
});
