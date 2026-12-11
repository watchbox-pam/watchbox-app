import { StyleSheet } from "react-native";

// Hauteur minimale de la barre de saisie fixée en bas de l'écran
export const INPUT_BAR_HEIGHT = 64;

const styles = StyleSheet.create({
	section: {
		// Éloigne les commentaires du casting / de l'équipe
		marginTop: 48,
		// Laisse la place à la barre de saisie pour ne pas masquer le dernier commentaire
		paddingBottom: INPUT_BAR_HEIGHT + 16
	},
	// Séparation : fine ligne qui s'estompe sur les bords, avec un trait rouge au centre
	divider: {
		height: StyleSheet.hairlineWidth * 2,
		marginHorizontal: 20,
		justifyContent: "center",
		alignItems: "center"
	},
	dividerLine: {
		...StyleSheet.absoluteFillObject
	},
	dividerAccent: {
		width: 36,
		height: 3,
		borderRadius: 2,
		backgroundColor: "#E8173A"
	},
	// « Commentaires », même taille que « Casting »
	header: {
		flexDirection: "row",
		alignItems: "baseline",
		paddingHorizontal: 20,
		paddingTop: 24
	},
	headerTitle: {
		fontSize: 25
	},
	// « Aucun commentaire » : un peu d'air sous le titre
	empty: {
		marginTop: 24,
		color: "#8A9BB5",
		fontSize: 16
	},
	overlay: {
		...StyleSheet.absoluteFillObject
	},
	inputBar: {
		position: "absolute",
		left: 0,
		right: 0,
		minHeight: INPUT_BAR_HEIGHT,
		paddingHorizontal: 12,
		paddingVertical: 10,
		backgroundColor: "#102A4C",
		borderTopWidth: StyleSheet.hairlineWidth,
		borderTopColor: "#2A4468"
	},
	inputRow: {
		flexDirection: "row",
		alignItems: "center"
	},
	// « Réponse à @pseudo  ✕ » au-dessus du champ
	replyBanner: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 4,
		paddingBottom: 8
	},
	replyBannerText: {
		flex: 1,
		fontSize: 13,
		color: "#8A9BB5",
		marginRight: 8
	},
	// « ⚠ Ton commentaire sera masqué (spoiler) » au-dessus du champ
	spoilerBannerText: {
		flex: 1,
		fontSize: 13,
		color: "#F5A623",
		marginRight: 8
	},
	// Bouton ⚠ à gauche du champ
	spoilerToggle: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 8
	},
	spoilerToggleActive: {
		backgroundColor: "rgba(245, 166, 35, 0.18)"
	},
	input: {
		flex: 1,
		maxHeight: 100,
		minHeight: 40,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 20,
		backgroundColor: "#0A1E38",
		color: "#fff",
		fontSize: 15
	},
	sendButton: {
		marginLeft: 8,
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "#AC2128",
		alignItems: "center",
		justifyContent: "center"
	},
	sendButtonDisabled: {
		opacity: 0.5
	}
});

export default styles;
