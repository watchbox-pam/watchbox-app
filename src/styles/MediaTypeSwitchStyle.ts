import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		gap: 4,
		padding: 4,
		borderRadius: 14,
		backgroundColor: "#0d2240",
		borderWidth: 1,
		borderColor: "#1B2F4D"
	},
	option: {
		flex: 1,
		height: 40,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "transparent"
	},
	optionActive: {
		backgroundColor: "#13396A",
		borderColor: "#AC2821"
	},
	label: {
		color: "#FFFFFF",
		fontSize: 14,
		fontWeight: "600"
	}
});

export default styles;
