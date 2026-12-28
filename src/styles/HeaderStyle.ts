import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingHorizontal: 20,
		// L'app place déjà l'écran sous la barre d'état : même espace au-dessus et au-dessous
		paddingTop: 16,
		marginBottom: 16,
		width: "100%"
	},
	title: {
		fontSize: 30,
		lineHeight: 38,
		fontWeight: "700",
		color: "#FFFFFF",
		// Android ajoute une marge interne à la police : sans elle, le titre est centré sur le bouton
		includeFontPadding: false,
		textAlignVertical: "center"
	}
});

export default styles;
