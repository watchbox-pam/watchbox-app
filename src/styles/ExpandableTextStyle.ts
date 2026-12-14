import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	// Same width as the visible text, but not drawn
	measure: {
		position: "absolute",
		left: 0,
		right: 0,
		opacity: 0
	},
	button: {
		marginTop: 6,
		alignSelf: "flex-start"
	},
	buttonText: {
		color: "#4E9BF5",
		fontWeight: "bold"
	}
});

export default styles;
