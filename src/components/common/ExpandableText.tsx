import { useState } from "react";
import {
	StyleProp,
	StyleSheet,
	TextStyle,
	TouchableOpacity,
	View
} from "react-native";
import StyledText from "@/src/components/common/StyledText";
import styles from "@/src/styles/ExpandableTextStyle";

// Long text cut after a few lines, with a "Voir plus…" button only when it does not fit
export default function ExpandableText({
	text,
	style,
	numberOfLines = 5,
	testID
}: {
	text: string;
	style?: StyleProp<TextStyle>;
	numberOfLines?: number;
	testID?: string;
}) {
	const [expanded, setExpanded] = useState(false);
	const [overflows, setOverflows] = useState(false);
	// The button lines up with the text, which may have its own padding
	const { paddingLeft, paddingHorizontal, padding } =
		StyleSheet.flatten(style) ?? {};
	const buttonIndent = paddingLeft ?? paddingHorizontal ?? padding ?? 0;

	return (
		<View testID={testID}>
			{/* Invisible full text, only used to count its lines */}
			<StyledText
				style={[style, styles.measure]}
				aria-hidden
				importantForAccessibility="no-hide-descendants"
				onTextLayout={(event) =>
					setOverflows(event.nativeEvent.lines.length > numberOfLines)
				}>
				{text}
			</StyledText>

			<StyledText
				style={style}
				numberOfLines={expanded ? undefined : numberOfLines}
				ellipsizeMode="tail">
				{text}
			</StyledText>

			{overflows && (
				<TouchableOpacity
					style={[styles.button, { marginLeft: buttonIndent }]}
					accessibilityRole="button"
					hitSlop={8}
					onPress={() => setExpanded(!expanded)}>
					<StyledText style={styles.buttonText}>
						{expanded ? "Voir moins" : "Voir plus…"}
					</StyledText>
				</TouchableOpacity>
			)}
		</View>
	);
}
