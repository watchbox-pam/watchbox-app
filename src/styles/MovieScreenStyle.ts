import { StyleSheet } from "react-native";

// Charte WatchBox (refonte) : bleu nuit, bleus de surface, rouge d'accent
export const COLORS = {
	background: "#0A1E38",
	surface: "#13396A",
	surfaceDark: "#0d2240",
	border: "#1f4a80",
	divider: "#1B2F4D",
	accent: "#AC2821",
	accentLight: "#ff8a80",
	text: "#FFFFFF",
	textSoft: "#c0d4f0",
	textMuted: "#8A9BB5",
	seen: "#5BD69A"
};

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: COLORS.background },
	content: { paddingBottom: 32 },
	loading: {
		flex: 1,
		backgroundColor: COLORS.background,
		justifyContent: "center"
	},

	// Bannière
	banner: { height: 290, width: "100%" },
	bannerImage: { ...StyleSheet.absoluteFillObject },
	bannerPlaceholder: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: COLORS.surface
	},
	bannerGradient: { ...StyleSheet.absoluteFillObject },
	header: {
		position: "absolute",
		left: 20,
		right: 20,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		zIndex: 10
	},
	roundButton: {
		width: 44,
		height: 44,
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.18)",
		backgroundColor: "rgba(10,30,56,0.6)",
		alignItems: "center",
		justifyContent: "center"
	},

	// Affiche + titre
	hero: {
		marginTop: -110,
		paddingHorizontal: 20,
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 18
	},
	poster: {
		width: 124,
		aspectRatio: 2 / 3,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.12)",
		backgroundColor: COLORS.divider
	},
	heroInfo: { flex: 1, minWidth: 0, paddingBottom: 6 },
	title: {
		fontSize: 36,
		lineHeight: 40,
		fontWeight: "700",
		marginBottom: 8
	},
	metaRow: { flexDirection: "row", alignItems: "center", gap: 8 },
	metaText: { color: COLORS.textSoft, fontSize: 14 },
	ageTag: {
		borderWidth: 1,
		borderColor: "#4a6a8a",
		borderRadius: 5,
		paddingHorizontal: 6,
		paddingVertical: 1
	},
	ageText: { color: COLORS.textSoft, fontSize: 12 },

	// Genres
	genres: {
		paddingHorizontal: 20,
		paddingTop: 20,
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 8
	},
	genrePill: {
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 999,
		backgroundColor: COLORS.surface,
		borderWidth: 1,
		borderColor: COLORS.accent
	},
	genreText: { color: COLORS.text, fontSize: 13 },

	// Actions
	actions: {
		flexDirection: "row",
		paddingHorizontal: 8,
		paddingTop: 22
	},
	action: {
		flex: 1,
		alignItems: "center",
		gap: 6,
		paddingVertical: 6,
		minHeight: 64
	},
	actionLabel: { color: COLORS.textSoft, fontSize: 13 },
	actionDisabled: { opacity: 0.4 },
	divider: {
		height: 1,
		backgroundColor: COLORS.divider,
		marginHorizontal: 20,
		marginTop: 18
	},

	// Sections
	section: { paddingHorizontal: 20, paddingTop: 24 },
	sectionTitle: { fontSize: 22, fontWeight: "600", marginBottom: 12 },
	overview: { color: COLORS.textSoft, fontSize: 15, lineHeight: 24 },
	readMore: {
		color: COLORS.accentLight,
		fontSize: 15,
		fontWeight: "600",
		marginTop: 8
	},
	people: { flexDirection: "row", gap: 24, marginTop: 8 }
});

export default styles;
