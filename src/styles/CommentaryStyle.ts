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
	// Pas de marge horizontale ici : chaque ligne porte la sienne,
	// pour que le surlignage de l'appui long prenne toute la largeur
	commentContainer: {
		width: "100%",
		paddingVertical: 10
	},
	// --- Commentaire, mise en page type Instagram ---
	// [photo] [pseudo · âge / texte / Répondre]              [♥ / nb]
	comment: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingHorizontal: 20,
		paddingVertical: 10
	},
	// Léger surlignage pendant l'appui long
	commentPressed: {
		backgroundColor: "rgba(255, 255, 255, 0.05)"
	},
	// Réponse : décalée sous le texte du commentaire parent (20 marge + 36 photo + 12),
	// en padding (et non en marge) pour que le surlignage parte du bord de l'écran
	reply: {
		paddingLeft: 68,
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
	// Bloc sombre affiché à la place du texte d'un spoiler
	spoilerMask: {
		flexDirection: "row",
		alignItems: "center",
		alignSelf: "flex-start",
		marginTop: 4,
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 10,
		backgroundColor: "#0A1E38",
		borderWidth: StyleSheet.hairlineWidth,
		borderColor: "#2A4468"
	},
	spoilerMaskText: {
		fontSize: 14,
		color: "#8A9BB5",
		marginLeft: 6
	},
	// Petit rappel « Spoiler » au-dessus d'un spoiler révélé
	spoilerRevealedTag: {
		fontSize: 12,
		color: "#F5A623",
		marginTop: 2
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
		marginLeft: 68,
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
