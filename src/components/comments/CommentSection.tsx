import { View, TouchableOpacity } from "react-native";
import Review from "@/src/models/Review";
import styles from "@/src/styles/CommentaryStyle";
import React, { useEffect, useMemo, useState } from "react";
import MovieReview from "@/src/components/comments/MovieReview";
import StyledText from "@/src/components/common/StyledText";
import useSessionStore, { SessionStore } from "@/src/zustand/sessionStore";

interface CommentSectionProps {
	isMyComments: boolean;
	reviews: Review[];
	// Appelé quand on appuie sur « Répondre » (masque le bouton si absent)
	onReply?: (review: Review) => void;
	// Appui long sur un commentaire (menu supprimer / signaler)
	onLongPress?: (review: Review) => void;
	// Fil à déplier automatiquement (ex. après avoir posté une réponse)
	expandedThreadId?: number | null;
}

// Liste des commentaires, avec leurs réponses regroupées dessous (comme Instagram) :
// commentaires de l'utilisateur en premier, puis les plus likés ; réponses dans l'ordre chronologique.
const CommentSection: React.FC<CommentSectionProps> = ({
	reviews,
	onReply,
	onLongPress,
	expandedThreadId
}) => {
	const [expanded, setExpanded] = useState<Set<number>>(new Set());
	const currentUserId = useSessionStore(
		(state: SessionStore) => state.user?.id
	);

	useEffect(() => {
		if (expandedThreadId != null) {
			setExpanded((prev) => new Set(prev).add(expandedThreadId));
		}
	}, [expandedThreadId]);

	const { topLevel, repliesByParent } = useMemo(() => {
		const ids = new Set(reviews.map((r) => r.id));
		const replies = new Map<number, Review[]>();
		const top: Review[] = [];
		for (const review of reviews) {
			// Une réponse dont le parent n'est pas dans la liste est affichée comme un commentaire
			if (review.parentId != null && ids.has(review.parentId)) {
				const list = replies.get(review.parentId) ?? [];
				list.push(review);
				replies.set(review.parentId, list);
			} else {
				top.push(review);
			}
		}
		// Le backend renvoie du plus récent au plus ancien : on inverse pour les réponses
		replies.forEach((list) => list.reverse());

		// Commentaires principaux : ceux de l'utilisateur connecté d'abord (du plus récent
		// au plus ancien), puis les autres par nombre de likes décroissant.
		// Le tri est stable : à égalité, l'ordre du backend (plus récent d'abord) est conservé.
		const isMine = (r: Review) =>
			currentUserId != null && String(r.userId) === String(currentUserId);
		top.sort((a, b) => {
			const mineA = isMine(a);
			const mineB = isMine(b);
			if (mineA !== mineB) return mineA ? -1 : 1;
			if (mineA) return 0;
			return (b.likes ?? 0) - (a.likes ?? 0);
		});

		return { topLevel: top, repliesByParent: replies };
	}, [reviews, currentUserId]);

	const toggle = (id: number) =>
		setExpanded((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});

	return (
		<View style={styles.commentContainer}>
			{topLevel.map((review, index) => {
				const replies =
					review.id != null
						? (repliesByParent.get(review.id) ?? [])
						: [];
				const isOpen = review.id != null && expanded.has(review.id);
				return (
					<View key={String(review.id ?? index)}>
						<MovieReview
							review={review}
							onReply={onReply}
							onLongPress={onLongPress}
						/>
						{replies.length > 0 && (
							<TouchableOpacity
								style={styles.toggleReplies}
								onPress={() => toggle(review.id!)}>
								<View style={styles.toggleRepliesLine} />
								<StyledText style={styles.toggleRepliesText}>
									{isOpen
										? "Masquer les réponses"
										: `Voir ${replies.length === 1 ? "la réponse" : `les ${replies.length} réponses`}`}
								</StyledText>
							</TouchableOpacity>
						)}
						{isOpen &&
							replies.map((reply) => (
								<MovieReview
									key={String(reply.id)}
									review={reply}
									isReply
									onReply={onReply}
									onLongPress={onLongPress}
								/>
							))}
					</View>
				);
			})}
		</View>
	);
};

export default CommentSection;
