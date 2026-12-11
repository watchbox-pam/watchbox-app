import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#0A1E38",
		width: "100%"
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: 20
	},
	CommentTitle: {
		fontSize: 22,
		fontWeight: "bold",
		marginBottom: 10,
		color: "#fff"
	},
	addComment: {
		backgroundColor: "#AC2128",
		width: "auto",
		borderRadius: 12,
		padding: 10,
		alignItems: "center",
		margin: 8,
		color: "#fff",
		fontWeight: "bold",
		fontSize: 17
	},
	commentContainer: {
		width: "100%",
		paddingHorizontal: 20,
		paddingVertical: 10
	},
	// --- Commentaire, mise en page type Instagram ---
	// [photo] [pseudo · âge / texte / Répondre]              [♥ / nb]
	comment: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingVertical: 10
	},
	// Réponse : décalée sous le texte du commentaire parent (36 photo + 12 marge)
	reply: {
		marginLeft: 48,
		paddingVertical: 6
	},
	userPicture: {
		width: 36,
		height: 36,
		borderRadius: 18,
		marginRight: 12
	},
	replyPicture: {
		width: 26,
		height: 26,
		borderRadius: 13,
		marginRight: 10
	},
	commentContent: {
		flex: 1
	},
	commentHeader: {
		flexDirection: "row",
		alignItems: "baseline"
	},
	userName: {
		fontWeight: "bold",
		fontSize: 14,
		flexShrink: 1
	},
	commentMeta: {
		fontSize: 13,
		color: "#8A9BB5",
		marginLeft: 8
	},
	commentBody: {
		fontSize: 15,
		lineHeight: 21,
		marginTop: 2
	},
	spoilerLabel: {
		fontSize: 15,
		marginTop: 2,
		color: "#8A9BB5",
		fontStyle: "italic"
	},
	replyButton: {
		alignSelf: "flex-start",
		marginTop: 6
	},
	replyButtonText: {
		fontSize: 13,
		fontWeight: "bold",
		color: "#8A9BB5"
	},
	likeButton: {
		alignItems: "center",
		width: 32,
		marginLeft: 8,
		paddingTop: 4
	},
	likeCount: {
		fontSize: 12,
		color: "#8A9BB5",
		marginTop: 2
	},
	// « ── Voir les 3 réponses »
	toggleReplies: {
		flexDirection: "row",
		alignItems: "center",
		marginLeft: 48,
		paddingVertical: 6
	},
	toggleRepliesLine: {
		width: 24,
		height: StyleSheet.hairlineWidth * 2,
		backgroundColor: "#8A9BB5",
		marginRight: 10
	},
	toggleRepliesText: {
		fontSize: 13,
		fontWeight: "bold",
		color: "#8A9BB5"
	},
	coms: {
		fontSize: 20,
		marginBottom: 30,
		textAlign: "center"
	}
});

export default styles;
