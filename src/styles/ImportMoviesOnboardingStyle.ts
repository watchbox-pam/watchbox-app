import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		justifyContent: "center",
		padding: 20,
		backgroundColor: "#0A1E38"
	},
	content: {
		width: "100%",
		maxWidth: 520,
		alignSelf: "center"
	},
	step: {
		color: "#9AA4B2",
		fontSize: 13,
		textTransform: "uppercase",
		letterSpacing: 1,
		textAlign: "center",
		marginBottom: 6
	},
	title: {
		color: "#fff",
		fontSize: 28,
		textAlign: "center",
		marginBottom: 12
	},
	description: {
		color: "#fff",
		fontSize: 16,
		lineHeight: 24,
		textAlign: "center",
		marginBottom: 28
	},
	loader: {
		marginVertical: 28
	},
	skipButton: {
		alignItems: "center",
		paddingVertical: 16
	},
	skipText: {
		color: "#fff",
		fontSize: 16,
		textDecorationLine: "underline"
	}
});

export default styles;
