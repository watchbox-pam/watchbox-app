import { StyleSheet } from "react-native";

export const DANGER_COLOR = "#ED4956";
export const MUTED_COLOR = "#8A9BB5";

const styles = StyleSheet.create({
	backdrop: {
		flex: 1,
		justifyContent: "flex-end",
		backgroundColor: "rgba(0, 0, 0, 0.5)"
	},
	sheet: {
		backgroundColor: "#13294A",
		borderTopLeftRadius: 16,
		borderTopRightRadius: 16,
		paddingTop: 8
	},
	// Petite barre grise en haut, comme les menus Instagram
	handle: {
		alignSelf: "center",
		width: 40,
		height: 4,
		borderRadius: 2,
		backgroundColor: "#3A5478",
		marginBottom: 8
	},
	title: {
		fontSize: 16,
		fontWeight: "bold",
		textAlign: "center",
		paddingVertical: 10
	},
	subtitle: {
		fontSize: 14,
		color: MUTED_COLOR,
		textAlign: "center",
		paddingHorizontal: 24,
		marginBottom: 8
	},
	separator: {
		height: StyleSheet.hairlineWidth,
		backgroundColor: "#2A4468"
	},
	option: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 20,
		paddingVertical: 15
	},
	optionIcon: {
		width: 28
	},
	optionText: {
		flex: 1,
		fontSize: 16
	},
	optionDanger: {
		color: DANGER_COLOR
	},
	// Écran « Merci pour ton signalement »
	done: {
		alignItems: "center",
		paddingHorizontal: 24,
		paddingVertical: 16
	},
	doneButton: {
		alignSelf: "stretch",
		alignItems: "center",
		marginTop: 16,
		marginHorizontal: 20,
		paddingVertical: 12,
		borderRadius: 10,
		backgroundColor: "#AC2128"
	},
	doneButtonText: {
		fontSize: 15,
		fontWeight: "bold"
	}
});

export default styles;
