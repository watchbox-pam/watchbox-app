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
		marginRight: 12
	},
	seasonPoster: {
		width: 110,
		height: 165,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.12)",
		backgroundColor: "#1B2F4D"
	},
	// Saison entièrement vue : contour rouge
	seasonPosterComplete: {
		borderWidth: 2,
		borderColor: "#AC2821"
	},
	seasonName: {
		color: "#FFFFFF",
		fontSize: 14,
		fontWeight: "600",
		marginTop: 6
	},
	seasonEpisodes: {
		color: "#8A9BB5",
		fontSize: 12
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
		marginTop: 10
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
		alignItems: "center",
		paddingRight: 20,
		paddingLeft: 20,
		marginBottom: 16
	},
	// Same width on both sides so the middle stays centred, even with one button
	episodeNavSide: {
		width: 110,
		alignItems: "flex-start"
	},
	episodeNavSideEnd: {
		alignItems: "flex-end"
	},
	episodeNavCenter: {
		flex: 1,
		alignItems: "center",
		paddingHorizontal: 6
	},
	episodeNavLabel: {
		textAlign: "center"
	},
	episodeNavButton: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 10,
		paddingHorizontal: 10,
		borderRadius: 8,
		backgroundColor: "#1B2F4D"
	},
	episodeNavText: {
		fontSize: 14,
		marginHorizontal: 6
	},

	// Watched episodes
	watchedProgress: {
		fontSize: 13,
		marginTop: 6,
		color: "#ff8a80",
		fontWeight: "600"
	},
	seasonWatched: {
		fontSize: 12,
		marginTop: 2,
		color: "#ff8a80"
	},
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between"
	},
	watchedButton: {
		flexDirection: "row",
		alignItems: "center",
		alignSelf: "flex-start",
		paddingVertical: 8,
		paddingHorizontal: 12,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#AC2821",
		marginTop: 10
	},
	watchedButtonActive: {
		backgroundColor: "#AC2821"
	},
	watchedButtonText: {
		fontSize: 13,
		marginLeft: 6
	},
	// Episode not aired yet
	watchedButtonDisabled: {
		borderColor: "#4a6a8a"
	},
	watchedButtonTextDisabled: {
		color: "#4a6a8a"
	},
	episodeCheck: {
		paddingLeft: 10,
		paddingVertical: 4
	}
});

export default styles;
