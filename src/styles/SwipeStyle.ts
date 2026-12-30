import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#0A1E38",
		alignItems: "center",
		justifyContent: "center"
	},
	centered: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#0A1E38",
		gap: 30
	},
	cardContainer: {
		flex: 1,
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#0A1E38"
	},
	loadingText: {
		marginTop: 16,
		color: "#ff8a80",
		fontSize: 15
	},
	endTitle: {
		fontFamily: "Oswald",
		fontSize: 30,
		fontWeight: "700",
		color: "#ffffff"
	},
	endStats: {
		flexDirection: "row",
		gap: 10,
		paddingHorizontal: 20
	},
	btnIconEndStats: {
		fontSize: 32,
		lineHeight: 36
	},
	endText: {
		width: 104,
		height: 130,
		borderRadius: 16,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		justifyContent: "space-evenly",
		alignItems: "center",
		flexDirection: "column"
	},
	btnLabelEndStats: {
		fontSize: 15,
		fontWeight: "800",
		letterSpacing: 1.5
	},
	LabelEndStats: {
		fontSize: 25,
		fontWeight: "bold",
		letterSpacing: 1.5
	},
	header: {
		alignSelf: "stretch",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingTop: 16,
		paddingBottom: 8
	},
	headerTitle: {
		fontFamily: "Oswald",
		fontSize: 30,
		lineHeight: 38,
		fontWeight: "700",
		color: "#FFFFFF",
		includeFontPadding: false
	},
	counter: {
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 999,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	counterText: { color: "#c0d4f0", fontSize: 13 },
	buttonContainer: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: 28,
		paddingBottom: 20,
		paddingTop: 12
	},
	dislikeBtn: {
		width: 64,
		height: 64,
		borderRadius: 32,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#0F2E57",
		borderWidth: 2,
		borderColor: "#4a6a8a"
	},
	middleColumn: {
		alignItems: "center",
		gap: 10
	},
	skipBtn: {
		width: 52,
		height: 56,
		borderRadius: 26,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	infoBtn: {
		width: 48,
		height: 48,
		borderRadius: 24,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#0d2240",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	likeBtn: {
		width: 64,
		height: 64,
		borderRadius: 32,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#AC2821",
		shadowColor: "#AC2821",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.35,
		shadowRadius: 10,
		elevation: 6
	},
	emptyText: { color: "#c0d4f0", fontSize: 16 },
	btnIcon: {
		fontSize: 22,
		lineHeight: 26
	},
	btnLabel: {
		fontSize: 10,
		fontWeight: "800",
		letterSpacing: 1.5
	},
	btnText: { fontSize: 26, color: "#ffffff", fontWeight: "700" }
});

export default styles;
