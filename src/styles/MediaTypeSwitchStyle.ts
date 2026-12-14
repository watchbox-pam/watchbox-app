import { StyleSheet } from "react-native";

const PADDING = 4;
export const OPTION_WIDTH = 50;

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		padding: PADDING,
		borderRadius: 22,
		backgroundColor: "#13396A"
	},
	option: {
		width: OPTION_WIDTH,
		paddingVertical: 6,
		alignItems: "center",
		borderRadius: 18
	},
	// Red background that slides under the selected icon
	pill: {
		position: "absolute",
		top: PADDING,
		bottom: PADDING,
		left: PADDING,
		width: OPTION_WIDTH,
		borderRadius: 18,
		backgroundColor: "#AC2821"
	}
});

export default styles;
