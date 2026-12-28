import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		height: 265,
		paddingLeft: 20
	},
	itemContainer: {
		marginRight: 12,
		alignItems: "center"
	},
	image: {
		width: 170,
		aspectRatio: 2 / 3,
		borderRadius: 14
	},
	title: {
		color: "#ffffff",
		fontSize: 21,
		fontWeight: "bold",
		textAlign: "left",
		marginTop: 10,
		width: "100%"
	},
	overview: {
		color: "#ffffff",
		fontSize: 15,
		opacity: 0.8,
		marginTop: 4,
		width: "100%"
	}
});

export default styles;
