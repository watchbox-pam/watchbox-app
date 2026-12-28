import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#0A1E38",
		margin: 0,
		padding: 0
	},
	topSection: {
		marginHorizontal: 20,
		flexDirection: "row",
		alignItems: "center",
		height: 50,
		marginBottom: 6,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#AC2821",
		borderRadius: 14,
		zIndex: 10
	},
	input: {
		color: "#FFFFFF",
		fontSize: 15,
		paddingRight: 36,
		height: 48,
		width: "100%"
	},
	clearButton: {
		position: "absolute",
		right: 8,
		top: 0,
		bottom: 0,
		justifyContent: "center",
		padding: 4
	},
	BtnSearch: {
		paddingLeft: 16,
		paddingRight: 10,
		height: "100%",
		alignItems: "center",
		justifyContent: "center"
	},
	TextSearch: {
		color: "#000",
		margin: "auto",
		fontSize: 18
	},
	searchInputContainer: {
		flex: 1,
		position: "relative"
	},
	suggestionsContainer: {
		position: "absolute",
		top: "100%",
		left: -46,
		right: -1,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		borderRadius: 14,
		marginTop: 8,
		maxHeight: 300,
		overflow: "hidden",
		zIndex: 1000,
		elevation: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.35,
		shadowRadius: 10
	},
	suggestionItem: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 13,
		paddingHorizontal: 16,
		borderBottomWidth: 1,
		borderBottomColor: "#1B2F4D"
	},
	suggestionImage: {
		width: 40,
		height: 60,
		borderRadius: 4,
		marginRight: 12
	},
	suggestionText: {
		flex: 1,
		color: "#fff",
		fontSize: 14
	},
	suggestionLoadingContainer: {
		padding: 20,
		alignItems: "center"
	},

	filterSection: {
		marginHorizontal: 20,
		marginTop: 12,
		marginBottom: 8,
		flexDirection: "row",
		alignItems: "center",
		gap: 8
	},
	listFilters: {
		flexGrow: 0,
		flexShrink: 1
	},
	filterContainer: {
		borderWidth: 1,
		borderColor: "#1B2F4D",
		backgroundColor: "#0d2240",
		borderRadius: 999,
		marginRight: 8,
		paddingHorizontal: 16,
		height: 36,
		justifyContent: "center"
	},
	selectedFilterContainer: {
		backgroundColor: "#13396A",
		borderColor: "#AC2821"
	},
	filter: {
		color: "#FFFFFF",
		fontSize: 13,
		fontWeight: "500"
	},
	selectedFilter: {
		color: "#FFFFFF",
		fontWeight: "600"
	},
	contInfo: {
		flex: 1,
		flexDirection: "row",
		width: "100%"
	},
	viewResult: {
		height: 175,
		width: "100%",
		marginHorizontal: 20,
		marginVertical: 10
	},
	resultatInfo: {
		flex: 1,
		flexDirection: "row"
	},
	image: {
		aspectRatio: 2 / 3,
		borderRadius: 10,
		backgroundColor: "#313131"
	},
	resultInfo: {
		width: "60%",
		marginLeft: "5%",
		display: "flex",
		alignContent: "flex-start",
		alignItems: "flex-start"
	},
	resultTitle: {
		color: "#FFFFFF",
		fontWeight: "bold",
		fontSize: 20,
		flexWrap: "wrap",
		width: "100%"
	},
	resultDetails: {
		color: "#c0d4f0",
		fontSize: 14
	},
	resultDetailsOverview: {
		color: "#c0d4f0",
		fontSize: 14,
		marginTop: 5
	},
	avis: {
		color: "#fff"
	},
	separator: {
		width: "100%",
		height: 1,
		backgroundColor: "#1B2F4D",
		marginVertical: 10
	},
	NoResult: {
		textAlign: "center",
		marginTop: 48,
		marginHorizontal: 20,
		fontSize: 16,
		color: "#8A9BB5"
	},
	sectionTitle: {
		marginHorizontal: 20,
		fontSize: 22,
		color: "#FFFFFF",
		marginTop: 16,
		marginBottom: 10,
		fontWeight: "600"
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center"
	},
	// Provider filter button styles
	providerFilterButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "#0d2240",
		paddingHorizontal: 14,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: "#1B2F4D",
		height: 36
	},
	activeProviderFilterButton: {
		backgroundColor: "#13396A",
		borderColor: "#AC2821"
	},
	providerFilterText: {
		color: "#FFFFFF",
		fontSize: 13,
		fontWeight: "500"
	},
	// Provider filter modal styles
	providerFilterContainer: {
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		borderRadius: 16,
		padding: 16,
		marginHorizontal: 20,
		marginBottom: 10
	},
	providerFilterHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 15
	},
	providerFilterTitle: {
		color: "#FFFFFF",
		fontSize: 18,
		fontWeight: "600"
	},
	clearText: {
		color: "#ff8a80",
		fontSize: 13,
		fontWeight: "600"
	},
	providerList: {
		flexDirection: "row",
		marginBottom: 15
	},
	providerItem: {
		width: 64,
		height: 64,
		borderRadius: 14,
		marginRight: 10,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#0d2240",
		borderWidth: 2,
		borderColor: "transparent"
	},
	selectedProviderItem: {
		borderColor: "#AC2821",
		borderWidth: 2
	},
	providerLogo: {
		width: 52,
		height: 52,
		borderRadius: 12
	},
	providerName: {
		color: "#fff",
		textAlign: "center",
		fontSize: 12,
		padding: 5
	},
	providerFilterActions: {
		flexDirection: "row",
		justifyContent: "flex-end"
	},
	providerFilterApplyButton: {
		backgroundColor: "#AC2821",
		paddingHorizontal: 22,
		paddingVertical: 10,
		borderRadius: 999
	},
	providerFilterApplyText: {
		color: "#fff",
		fontWeight: "bold"
	},
	headers: {
		position: "fixed",
		top: 0,
		zIndex: 1,
		backgroundColor: "#0A1E38"
	},
	actorsGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		paddingHorizontal: 10,
		justifyContent: "space-between"
	},
	actorGridItem: {
		width: "48%",
		marginBottom: 15
	},
	actorCard: {
		alignItems: "center",
		backgroundColor: "#0F1C2E",
		borderRadius: 10,
		padding: 8
	},
	actorImage: {
		width: "100%",
		aspectRatio: 2 / 3,
		borderRadius: 8,
		backgroundColor: "#313131",
		marginBottom: 6
	},
	actorName: {
		color: "#FFFFFF",
		fontWeight: "bold",
		fontSize: 14,
		textAlign: "center",
		width: "100%"
	},
	actorDepartment: {
		color: "#aaa",
		fontSize: 12,
		textAlign: "center"
	}
});

export default styles;
