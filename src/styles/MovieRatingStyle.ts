import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
		// Même espace au-dessus et en dessous (la bande-annonce ajoute déjà 15 en haut)
		paddingTop: 28,
		paddingBottom: 13
	}
});

export default styles;
