import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	card: {
		backgroundColor: "#13396A",
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "#AC2821",
		position: "absolute",
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 8
		},
		shadowOpacity: 0.35,
		shadowRadius: 12,
		elevation: 8,
		overflow: "hidden"
	},
	posterImage: {
		aspectRatio: 2 / 3,
		width: "100%",
		height: "100%",
		margin: "auto"
	},
	// cardFooter: {
	// 	flex: 1,
	// 	paddingHorizontal: 16,
	// 	paddingVertical: 12,
	// 	justifyContent: "center"
	// },
	// cardTitle: {
	// 	fontSize: 17,
	// 	fontWeight: "700",
	// 	color: "#ffffff",
	// 	marginBottom: 2
	// },
	// cardMeta: { fontSize: 13, color: "#9ca3af" },
	label: {
		position: "absolute",
		paddingHorizontal: 14,
		paddingVertical: 6,
		borderRadius: 8,
		borderWidth: 3
	},
	labelText: {
		fontSize: 22,
		fontWeight: "900",
		letterSpacing: 2
	},
	likeLabel: {
		top: 28,
		left: 20,
		borderColor: "#ff8a80",
		transform: [{ rotate: "-15deg" }]
	},
	likeLabelText: {
		color: "#ff8a80"
	},
	nopeLabel: {
		top: 28,
		right: 20,
		borderColor: "#c0d4f0",
		transform: [{ rotate: "15deg" }]
	},
	nopeLabelText: {
		color: "#c0d4f0"
	},
	skipLabel: {
		top: 28,
		alignSelf: "center",
		borderColor: "#a8b8f8",
		transform: [{ rotate: "0deg" }]
	},
	skipLabelText: {
		color: "#a8b8f8"
	}
});

export default styles;
