import { StyleSheet } from "react-native";

const NAVY = "#0A1E38";
const CARD = "#0F2E57";
const ACCENT = "#AC2821";
const LIGHT = "#a8b8f8";

const styles = StyleSheet.create({
	wrapper: { flex: 1, backgroundColor: NAVY },
	header: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		paddingHorizontal: 20,
		paddingTop: 16,
		paddingBottom: 12,
		borderBottomWidth: 1,
		borderBottomColor: "#1B2F4D"
	},
	headerText: { flex: 1, minWidth: 0 },
	headerTitle: { color: "#FFFFFF", fontSize: 22, fontWeight: "600" },
	headerSubtitle: { color: "#8A9BB5", fontSize: 12, marginTop: 1 },
	roundButton: {
		width: 44,
		height: 44,
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "#1f4a80",
		backgroundColor: CARD,
		alignItems: "center",
		justifyContent: "center"
	},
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
		borderColor: ACCENT,
		backgroundColor: "#13396A",
		borderRadius: 999,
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
		borderWidth: 1,
		borderColor: "#1f4a80",
		borderRadius: 16,
		borderBottomLeftRadius: 4,
		paddingVertical: 12,
		paddingHorizontal: 12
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
		gap: 12,
		padding: 10,
		marginBottom: 10,
		backgroundColor: NAVY,
		borderWidth: 1,
		borderColor: "#1B2F4D",
		borderRadius: 12
	},
	poster: {
		width: 62,
		height: 93,
		borderRadius: 8,
		backgroundColor: "#1B3A66"
	},
	movieInfo: { flex: 1, minWidth: 0, gap: 4 },
	movieTitle: { color: "#FFFFFF", fontSize: 17, fontWeight: "600" },
	movieMeta: { color: "#c0d4f0", fontSize: 13 },
	reason: { color: "#FFFFFF", fontSize: 13, lineHeight: 18 },
	tags: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
	tag: {
		maxWidth: "100%",
		paddingHorizontal: 9,
		paddingVertical: 3,
		borderRadius: 999,
		borderWidth: 1,
		borderColor: ACCENT
	},
	tagText: { color: "#c0d4f0", fontSize: 11 },

	// Zone de saisie
	inputBar: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 8,
		paddingHorizontal: 16,
		paddingVertical: 10,
		backgroundColor: NAVY
	},
	input: {
		flex: 1,
		minHeight: 50,
		maxHeight: 120,
		backgroundColor: CARD,
		color: "#FFFFFF",
		borderWidth: 1,
		borderColor: ACCENT,
		borderRadius: 25,
		paddingHorizontal: 18,
		paddingTop: 14,
		paddingBottom: 14,
		fontSize: 15
	},
	sendButton: {
		width: 50,
		height: 50,
		borderRadius: 25,
		backgroundColor: ACCENT,
		alignItems: "center",
		justifyContent: "center"
	},
	sendButtonDisabled: { opacity: 0.4 }
});

export default styles;
