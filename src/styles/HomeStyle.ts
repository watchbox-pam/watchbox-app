import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	wrapper: {
		flex: 1,
		backgroundColor: "#0A1E38"
	},
	container: {
		flex: 1,
		margin: 0,
		padding: 0
	},
	sectionLoading: {
		marginTop: 80
	},
	contentContainer: {
		alignItems: "center",
		paddingBottom: 24
	},
	header: {
		alignSelf: "stretch",
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		paddingHorizontal: 20
	},
	brand: { alignItems: "flex-start" },
	brandLogo: { width: 32, height: 32, marginBottom: 2 },
	logo: {
		color: "#FFFFFF",
		fontSize: 28,
		fontWeight: "700",
		letterSpacing: 0.5
	},
	headerActions: { flexDirection: "row", gap: 10 },
	roundButton: {
		width: 44,
		height: 44,
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "#1f4a80",
		backgroundColor: "#0F2E57",
		alignItems: "center",
		justifyContent: "center"
	},
	switchRow: {
		alignSelf: "stretch",
		paddingHorizontal: 20,
		paddingTop: 18,
		paddingBottom: 8
	},
	titleHighlight: { color: "#ff8a80" },
	WatchList: {
		width: "100%",
		marginTop: 16
	},
	TitleWatchList: {
		flex: 1,
		flexDirection: "column",
		alignItems: "flex-start",
		marginLeft: 20,
		marginBottom: 12
	},
	TitleRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginHorizontal: 20,
		marginBottom: 12
	},
	MainTitleWatchList: {
		color: "#ffffff",
		fontSize: 22,
		fontWeight: "600"
	},
	SubTitleWatchList: {
		color: "#8A9BB5",
		padding: 0,
		fontSize: 13,
		marginTop: 2
	},
	toggle: {
		flexDirection: "row",
		borderRadius: 16,
		borderWidth: 1,
		borderColor: "#1B2F4D",
		backgroundColor: "#0d2240",
		padding: 2
	},
	toggleOption: {
		paddingVertical: 5,
		paddingHorizontal: 10,
		borderRadius: 14
	},
	toggleOptionActive: {
		backgroundColor: "#13396A",
		borderWidth: 1,
		borderColor: "#AC2821"
	},
	toggleText: {
		color: "#ffffffb0",
		fontSize: 12
	},
	toggleTextActive: {
		color: "#FFFFFF",
		fontWeight: "600"
	},
	loading: {
		backgroundColor: "#0A1E38",
		height: "100%",
		width: "100%",
		justifyContent: "center"
	},
	errorContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 20
	},
	errorText: {
		color: "#ff6b6b",
		textAlign: "center",
		marginBottom: 20
	},
	button: {
		backgroundColor: "#4a69bd",
		padding: 10,
		borderRadius: 5,
		marginTop: 10
	}
});

export default styles;
