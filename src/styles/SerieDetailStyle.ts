import { StyleSheet } from "react-native";

// Styles specific to the series page; the rest comes from MovieDetailStyle
const styles = StyleSheet.create({
	// Mêmes marges que le casting et la bande annonce de MovieDetailStyle
	seasonsContainer: {
		width: "100%",
		paddingRight: 20,
		paddingLeft: 20,
		marginTop: 30
	},
	seasonItem: {
		width: 110,
		marginRight: 12,
		marginTop: 10
	},
	seasonPoster: {
		width: 110,
		height: 165,
		borderRadius: 8,
		backgroundColor: "#1B2F4D"
	},
	seasonName: {
		fontSize: 14,
		marginTop: 6
	},
	seasonEpisodes: {
		fontSize: 12,
		opacity: 0.7
	}
});

export default styles;
