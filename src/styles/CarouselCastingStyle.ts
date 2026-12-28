import { StyleSheet } from "react-native";

// Casting en ronds avec contour rouge (refonte)
const styles = StyleSheet.create({
	item: {
		width: 80,
		marginRight: 12,
		alignItems: "center"
	},
	image: {
		width: 68,
		height: 68,
		borderRadius: 34,
		borderWidth: 2,
		borderColor: "#AC2821",
		backgroundColor: "#13396A"
	},
	noImage: {
		width: 68,
		height: 68,
		borderRadius: 34,
		borderWidth: 2,
		borderColor: "#AC2821",
		backgroundColor: "#13396A"
	},
	name: {
		marginTop: 6,
		textAlign: "center",
		fontSize: 13,
		width: 80
	},
	character: {
		textAlign: "center",
		fontSize: 12,
		color: "#8A9BB5",
		width: 80
	}
});

export default styles;
