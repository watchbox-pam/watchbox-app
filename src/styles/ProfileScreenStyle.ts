import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#0A1E38" },
	contentContainer: { paddingBottom: 40 },

	// Loading
	loading: {
		flex: 1,
		backgroundColor: "#0A1E38",
		justifyContent: "center",
		alignItems: "center"
	},

	// Banner
	bannerContainer: {
		width: "100%",
		height: 150,
		position: "relative",
		overflow: "hidden"
	},
	bannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
	bannerGradient: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		height: "75%"
	},
	bannerGradientTop: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		height: 60
	},

	// Barre du haut
	topBar: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		flexDirection: "row",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingTop: 16
	},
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

	// Identité (centrée)
	profileSection: {
		paddingHorizontal: 20,
		marginTop: -56,
		alignItems: "center"
	},
	avatarLoading: {
		position: "absolute",
		top: 0,
		left: 0,
		width: 96,
		height: 96,
		borderRadius: 48,
		backgroundColor: "rgba(10,30,56,0.6)",
		alignItems: "center",
		justifyContent: "center"
	},
	avatarBadge: {
		position: "absolute",
		right: 0,
		bottom: 2,
		width: 28,
		height: 28,
		borderRadius: 14,
		backgroundColor: "#AC2821",
		borderWidth: 2,
		borderColor: "#0A1E38",
		alignItems: "center",
		justifyContent: "center"
	},
	avatarRow: {
		width: "100%",
		height: 88,
		position: "relative",
		flexDirection: "row"
	},
	avatar: {
		width: 96,
		height: 96,
		borderRadius: 48,
		borderWidth: 3,
		borderColor: "#AC2821",
		backgroundColor: "#13396A"
	},
	avatarActions: {
		position: "absolute",
		right: 0,
		bottom: 6,
		flexDirection: "row",
		gap: 8
	},
	btnEdit: {
		backgroundColor: "rgba(30,144,255,0.12)",
		borderWidth: 1,
		borderColor: "rgba(30,144,255,0.35)",
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 20
	},
	btnEditText: { color: "#5BAAFF", fontSize: 12, fontWeight: "500" },
	btnDots: {
		backgroundColor: "rgba(255,255,255,0.07)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.12)",
		paddingHorizontal: 10,
		paddingVertical: 7,
		borderRadius: 20
	},

	editSectionLabel: {
		color: "#4a6a8a",
		fontSize: 11,
		fontWeight: "600",
		textTransform: "uppercase",
		letterSpacing: 0.8,
		marginBottom: 8
	},
	editMediaButton: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "rgba(255,255,255,0.05)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.08)",
		borderRadius: 12,
		padding: 14,
		marginBottom: 16,
		gap: 12
	},
	editMediaIcon: {
		fontSize: 18
	},
	editMediaText: {
		flex: 1,
		color: "#c0d4f0",
		fontSize: 14,
		fontWeight: "500"
	},
	editMediaArrow: {
		color: "#4a6a8a",
		fontSize: 20,
		lineHeight: 22
	},
	btnDotsText: { color: "#8ba4c0", fontSize: 12 },

	// Pseudo à gauche, abonnés / abonnements à droite
	nameRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		marginTop: 10
	},
	username: {
		color: "#ffffff",
		fontFamily: "Oswald",
		fontSize: 26,
		fontWeight: "700",
		marginTop: 12,
		maxWidth: "90%"
	},
	handle: {
		color: "#8A9BB5",
		fontSize: 14,
		marginTop: 2,
		marginBottom: 12,
		textAlign: "center"
	},

	// Stats
	statsCard: {
		marginHorizontal: 20,
		marginTop: 20,
		borderRadius: 16,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		overflow: "hidden"
	},
	statItemDivider: { borderRightWidth: 1, borderRightColor: "#1f4a80" },
	statLabelRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		marginBottom: 4
	},
	statTotal: {
		alignItems: "center",
		paddingVertical: 14,
		paddingHorizontal: 16,
		borderTopWidth: 1,
		borderTopColor: "#1f4a80"
	},
	statsRow: {
		flexDirection: "row",
		alignItems: "center",
		width: "100%"
	},
	statItem: {
		flex: 1,
		alignItems: "center",
		paddingVertical: 14
	},
	statNum: {
		color: "#ffffff",
		fontFamily: "Oswald",
		fontSize: 24,
		fontWeight: "600"
	},
	statLabel: {
		color: "#c0d4f0",
		fontSize: 12
	},

	// Raccourcis sous les statistiques
	shortcuts: {
		flexDirection: "row",
		gap: 10,
		marginHorizontal: 20,
		marginTop: 12
	},
	shortcut: {
		flex: 1,
		height: 48,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		borderRadius: 14,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80"
	},
	shortcutText: { color: "#FFFFFF", fontSize: 14, fontWeight: "500" },

	// Divider
	divider: {
		height: 1,
		backgroundColor: "#1B2F4D",
		marginVertical: 16,
		marginHorizontal: 20
	},

	// Sections
	section: { paddingHorizontal: 20, marginTop: 20 },
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 14
	},
	sectionTitle: {
		color: "#ffffff",
		fontFamily: "Oswald",
		fontSize: 20,
		fontWeight: "600"
	},
	btnAdd: {
		width: 36,
		height: 36,
		backgroundColor: "#13396A",
		borderWidth: 1,
		borderColor: "#AC2821",
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center"
	},
	btnAddText: {
		color: "#ffffff",
		fontSize: 18,
		fontWeight: "700",
		lineHeight: 22
	},

	// Playlist cards
	playlistCard: {
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		borderRadius: 14,
		paddingVertical: 12,
		paddingHorizontal: 14,
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		marginBottom: 10
	},
	playlistInfo: { flex: 1 },
	playlistName: {
		color: "#FFFFFF",
		fontSize: 15,
		fontWeight: "600"
	},
	playlistMeta: { color: "#8A9BB5", fontSize: 12, marginTop: 3 },
	badge: {
		backgroundColor: "rgba(30,144,255,0.12)",
		borderWidth: 1,
		borderColor: "rgba(30,144,255,0.22)",
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 20
	},
	badgeText: { color: "#5BAAFF", fontSize: 10, fontWeight: "600" },
	badgePrivate: {
		backgroundColor: "rgba(255,255,255,0.06)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.12)",
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 20
	},
	badgePrivateText: { color: "#6a8aaa", fontSize: 10, fontWeight: "600" },

	// Logout button
	btnLogout: {
		marginHorizontal: 24,
		marginTop: 20,
		paddingVertical: 14,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "rgba(255, 59, 59, 0.4)",
		backgroundColor: "rgba(255, 59, 59, 0.1)",
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center"
	},
	btnLogoutText: {
		color: "#ff4444",
		fontSize: 15,
		fontWeight: "500",
		marginLeft: 8
	},

	// Modal
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.65)",
		justifyContent: "flex-end"
	},
	modalSheet: {
		backgroundColor: "#0d2240",
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		padding: 24,
		borderWidth: 1,
		borderColor: "rgba(30,144,255,0.15)",
		borderBottomWidth: 0
	},
	modalHandle: {
		width: 36,
		height: 4,
		backgroundColor: "rgba(255,255,255,0.15)",
		borderRadius: 2,
		alignSelf: "center",
		marginBottom: 20
	},
	modalTitle: {
		color: "#ffffff",
		fontSize: 18,
		fontWeight: "700",
		marginBottom: 20,
		letterSpacing: -0.3
	},
	input: {
		width: "100%",
		backgroundColor: "rgba(255,255,255,0.05)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.1)",
		borderRadius: 12,
		padding: 14,
		color: "#ffffff",
		fontSize: 15,
		marginBottom: 16
	},
	checkboxRow: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 24,
		gap: 10
	},
	checkbox: {
		width: 22,
		height: 22,
		borderRadius: 6,
		borderWidth: 1.5,
		borderColor: "rgba(30,144,255,0.5)"
	},
	checkboxChecked: { backgroundColor: "#1E90FF", borderColor: "#1E90FF" },
	checkboxLabel: { color: "#c0d4f0", fontSize: 14 },
	modalButtons: { flexDirection: "row", gap: 10 },
	btnCancel: {
		flex: 1,
		padding: 14,
		borderRadius: 12,
		backgroundColor: "rgba(255,255,255,0.07)",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.1)",
		alignItems: "center"
	},
	btnCancelText: { color: "#8ba4c0", fontSize: 15, fontWeight: "600" },
	btnConfirm: {
		flex: 1,
		padding: 14,
		borderRadius: 12,
		backgroundColor: "#1E90FF",
		alignItems: "center"
	},
	btnConfirmText: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
	emptyPlaylists: {}
});

export default styles;
