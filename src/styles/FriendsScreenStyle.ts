import { StyleSheet } from "react-native";

const COLORS = {
	bg: "#0f1115",
	surface: "#1a1d24",
	border: "#262a33",
	text: "#ffffff",
	muted: "#8b909c",
	accent: "#1E90FF"
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 20,
		backgroundColor: "#0A1E38"
	},
	title: {
		fontSize: 20,
		fontWeight: "bold",
		marginBottom: 10,
		color: "#fff"
	},
	input: {
		height: 40,
		borderWidth: 1,
		borderRadius: 4,
		borderColor: "#6B737A",
		color: "#fff",
		padding: 5,
		marginBottom: 10,
		paddingHorizontal: 10,
		marginHorizontal: 16,
		marginVertical: 12,
		paddingVertical: 10,
		fontSize: 15
	},
	friend: {
		fontSize: 18,
		paddingVertical: 5,
		color: "#fff"
	},
	tabs: {
		flexDirection: "row",
		borderBottomWidth: StyleSheet.hairlineWidth,
		borderBottomColor: COLORS.border
	},
	tab: {
		flex: 1,
		alignItems: "center",
		paddingTop: 14
	},
	tabText: {
		fontSize: 15,
		fontWeight: "500",
		color: COLORS.muted,
		paddingBottom: 12
	},
	tabTextActive: {
		color: COLORS.text,
		fontWeight: "700"
	},
	tabIndicator: {
		alignSelf: "stretch",
		height: 2,
		backgroundColor: "transparent"
	},
	loader: {
		marginTop: 40
	},
	listContent: {
		paddingBottom: 24
	},
	emptyContainer: {
		flexGrow: 1,
		alignItems: "center",
		paddingTop: 48,
		paddingHorizontal: 32
	},
	emptyText: {
		color: COLORS.muted,
		fontSize: 15,
		textAlign: "center"
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 10
	},
	avatar: {
		width: 48,
		height: 48,
		borderRadius: 24
	},
	avatarFallback: {
		backgroundColor: COLORS.border,
		alignItems: "center",
		justifyContent: "center"
	},
	avatarInitial: {
		color: COLORS.text,
		fontSize: 18,
		fontWeight: "600"
	},
	name: {
		flex: 1,
		marginLeft: 14,
		marginRight: 12,
		color: COLORS.text,
		fontSize: 16,
		fontWeight: "600"
	},
	separator: {
		height: 1,
		backgroundColor: "rgba(30,144,255,0.18)",
		marginLeft: 78 // 16 de padding + 48 d'avatar + 14 d'espace : aligné sur le nom
	}
});

export default styles;
