import { Platform, StyleSheet } from "react-native";

const NAVY = "#0A1E38";
const CARD = "#0F2E57";
const ACCENT = "#AC2821";
const LIGHT = "#a8b8f8";

const styles = StyleSheet.create({
	wrapper: { flex: 1, backgroundColor: NAVY },
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: Platform.OS === "ios" ? 50 : 16,
		paddingBottom: 12,
		borderBottomWidth: 1,
		borderBottomColor: "rgba(168, 184, 248, 0.15)"
	},
	headerTitle: { color: "#FFFFFF", fontSize: 22 },
	headerSubtitle: { color: LIGHT, fontSize: 12, marginTop: 2 },
	resetButton: { padding: 6 },
	list: { flex: 1 },
	listContent: { padding: 16, paddingBottom: 24 },

	// Écran vide : présentation + suggestions
	intro: { alignItems: "center", paddingVertical: 24, gap: 10 },
	introTitle: { color: "#FFFFFF", fontSize: 24, textAlign: "center" },
	introText: {
		color: LIGHT,
		fontSize: 14,
		textAlign: "center",
		lineHeight: 20,
		paddingHorizontal: 12
	},
	suggestions: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "center",
		gap: 8,
		marginTop: 12
	},
	suggestion: {
		borderWidth: 1,
		borderColor: LIGHT,
		borderRadius: 18,
		paddingVertical: 8,
		paddingHorizontal: 14
	},
	suggestionText: { color: "#FFFFFF", fontSize: 13 },

	// Bulles
	userBubble: {
		alignSelf: "flex-end",
		marginBottom: 12,
		maxWidth: "85%",
		backgroundColor: ACCENT,
		borderRadius: 16,
		borderBottomRightRadius: 4,
		paddingVertical: 10,
		paddingHorizontal: 14
	},
	assistantBubble: {
		alignSelf: "flex-start",
		marginBottom: 12,
		maxWidth: "92%",
		backgroundColor: CARD,
		borderRadius: 16,
		borderBottomLeftRadius: 4,
		paddingVertical: 10,
		paddingHorizontal: 14
	},
	// Réponse avec des films : toute la largeur (la largeur en pixels est fixée dans l'écran)
	wideBubble: { alignSelf: "flex-start", maxWidth: "100%" },
	errorBubble: { borderWidth: 1, borderColor: ACCENT },
	bubbleText: { color: "#FFFFFF", fontSize: 15, lineHeight: 21 },
	typing: { flexDirection: "row", alignItems: "center", gap: 8 },
	typingText: { color: LIGHT, fontSize: 14, fontStyle: "italic" },

	// Cartes film
	movies: { marginTop: 10 },
	movieCard: {
		flexDirection: "row",
		marginBottom: 10,
		backgroundColor: NAVY,
		borderRadius: 10,
		overflow: "hidden"
	},
	poster: { width: 70, height: 105, backgroundColor: "#1B3A66" },
	movieInfo: { flex: 1, padding: 10, gap: 4 },
	movieTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
	movieMeta: { color: LIGHT, fontSize: 12 },
	reason: { color: "#D9DEE7", fontSize: 12, lineHeight: 16 },

	// Zone de saisie
	inputBar: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
		borderTopWidth: 1,
		borderTopColor: "rgba(168, 184, 248, 0.15)",
		backgroundColor: NAVY
	},
	input: {
		flex: 1,
		minHeight: 44,
		maxHeight: 120,
		backgroundColor: CARD,
		color: "#FFFFFF",
		borderRadius: 22,
		paddingHorizontal: 16,
		paddingTop: 12,
		paddingBottom: 12,
		fontSize: 15
	},
	sendButton: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: ACCENT,
		alignItems: "center",
		justifyContent: "center"
	},
	sendButtonDisabled: { opacity: 0.4 }
});

export default styles;
