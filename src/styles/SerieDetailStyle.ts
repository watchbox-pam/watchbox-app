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
	},

	// Season page: no banner, so the header is pushed under the back button
	seasonHeader: {
		marginTop: 80
	},
	noImage: {
		backgroundColor: "#1B2F4D"
	},

	// Season page: list of episodes
	episodesContainer: {
		width: "100%",
		paddingRight: 20,
		paddingLeft: 20,
		marginTop: 30
	},
	episodeItem: {
		marginTop: 16
	},
	episodeHeader: {
		flexDirection: "row",
		alignItems: "center"
	},
	episodeStill: {
		width: 140,
		height: 79,
		borderRadius: 6,
		backgroundColor: "#1B2F4D"
	},
	episodeInfo: {
		flex: 1,
		marginLeft: 12
	},
	episodeTitle: {
		fontSize: 16
	},
	episodeMeta: {
		fontSize: 12,
		opacity: 0.7,
		marginTop: 4
	},
	episodeOverview: {
		fontSize: 13,
		opacity: 0.85,
		marginTop: 8
	},

	// Episode page
	episodeHeaderInfo: {
		width: "100%",
		paddingRight: 20,
		paddingLeft: 20,
		marginBottom: 20
	},
	episodeRating: {
		fontSize: 14,
		marginTop: 4
	},
	crewContainer: {
		width: "100%",
		paddingRight: 20,
		paddingLeft: 20,
		marginTop: 30
	},
	episodeNav: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "space-between",
		paddingRight: 20,
		paddingLeft: 20,
		marginTop: 30,
		marginBottom: 30
	},
	episodeNavButton: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 10,
		paddingHorizontal: 14,
		borderRadius: 8,
		backgroundColor: "#1B2F4D"
	},
	episodeNavText: {
		fontSize: 14,
		marginHorizontal: 6
	}
});

export default styles;
