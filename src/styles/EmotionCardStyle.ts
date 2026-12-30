import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	card: {
		width: "48%",
		aspectRatio: 1.4,
		borderRadius: 16,
		marginBottom: 12,
		overflow: "hidden",
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	selectedCard: {
		backgroundColor: "#13396A",
		borderWidth: 2,
		borderColor: "#AC2821"
	},
	imageBackground: { flex: 1 },
	image: { borderRadius: 15 },
	gradient: {
		flex: 1,
		padding: 12,
		justifyContent: "space-between"
	},
	iconDot: {
		width: 34,
		height: 34,
		borderRadius: 17,
		backgroundColor: "rgba(10,30,56,0.7)",
		alignItems: "center",
		justifyContent: "center"
	},
	iconDotSelected: {
		backgroundColor: "#AC2821"
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
		fontFamily: "Oswald",
		letterSpacing: 0.6,
		color: "#FFFFFF",
		textShadowColor: "rgba(0,0,0,0.6)",
		textShadowRadius: 4
	},
	hint: {
		fontSize: 12,
		color: "#c0d4f0",
		marginTop: 2
	}
});

export default styles;
