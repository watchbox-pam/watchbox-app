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
		paddingVertical: 20
	},
	WatchList: {
		width: "99%",
		marginBottom: 10
	},
	TitleWatchList: {
		flex: 1,
		flexDirection: "column",
		alignItems: "flex-start",
		marginLeft: 10,
		marginBottom: 10
	},
	MainTitleWatchList: {
		color: "#ffffff",
		fontSize: 35
	},
	SubTitleWatchList: {
		color: "#ffffff85",
		padding: 0,
		fontSize: 18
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
