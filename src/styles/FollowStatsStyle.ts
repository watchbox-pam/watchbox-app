import { StyleSheet } from "react-native";

// Abonnés / abonnements en pastilles (refonte)
const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10
	},
	item: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		height: 36,
		paddingHorizontal: 14,
		borderRadius: 999,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	num: {
		color: "#ffffff",
		fontSize: 13,
		fontWeight: "700"
	},
	label: {
		color: "#FFFFFF",
		fontSize: 13
	}
});

export default styles;
