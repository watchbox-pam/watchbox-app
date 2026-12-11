import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: { alignSelf: "stretch", padding: 20 },
	buttonquizz: {
		backgroundColor: "#AC2821",
		borderRadius: 8,
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 14,
		paddingHorizontal: 16,
		gap: 12
	},
	iconQuizzButton: {
		backgroundColor: "rgba(255, 255, 255, 0.15)",
		borderRadius: 50,
		padding: 6
	},
	buttonText: {
		color: "#FFFFFF",
		fontSize: 18,
		fontWeight: "700",
		flex: 1
	}
});

export default styles;
