type Review = {
	id?: number;
	userId: string;
	mediaId: string;
	rating?: number | null;
	comment?: string | null;
	isSpoiler: boolean;
	user?: {
		username: string;
		picture: string;
	} | null;
	createdAt?: string;
	// Nombre de likes du commentaire et like de l'utilisateur connecté
	likes?: number;
	likedByMe?: boolean;
	// Id du commentaire auquel celui-ci répond (null = commentaire principal)
	parentId?: number | null;
	// Date de la dernière modification du texte (null = jamais modifié)
	editedAt?: string | null;
};

export default Review;
