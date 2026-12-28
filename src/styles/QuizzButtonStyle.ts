import { StyleSheet } from "react-native";

// Carte d'accès (assistant, quiz) : fond bleu, contour rouge, pastille rouge
const styles = StyleSheet.create({
	container: {
		alignSelf: "stretch",
		paddingHorizontal: 20,
		paddingVertical: 8
	},
	buttonquizz: {
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#AC2821",
		borderRadius: 16,
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 14,
		paddingHorizontal: 16,
		gap: 14
	},
	iconQuizzButton: {
		width: 42,
		height: 42,
		borderRadius: 21,
		backgroundColor: "#AC2821",
		alignItems: "center",
		justifyContent: "center"
	},
	textBlock: { flex: 1 },
	buttonText: {
		color: "#FFFFFF",
		fontSize: 15,
		fontWeight: "600"
	},
	subText: {
		color: "#c0d4f0",
		fontSize: 13,
		marginTop: 2
	}
});

export default styles;
