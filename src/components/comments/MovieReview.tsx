import { avatarSource } from "@/src/utils/userImage";
import Review from "@/src/models/Review";
import styles from "@/src/styles/CommentaryStyle";
import { Image, Pressable, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";
import StyledText from "@/src/components/common/StyledText";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { toggleReviewLike } from "@/src/services/ReviewService";
import { timeAgo } from "@/src/utils/timeAgo";

const LIKE_COLOR = "#E8173A";

interface MovieReviewProps {
	review: Review;
	// Réponse (affichage plus petit et décalé, comme Instagram)
	isReply?: boolean;
	// Appelé quand on appuie sur « Répondre »
	onReply?: (review: Review) => void;
	// Appui long : ouvre le menu d'actions (supprimer, signaler...)
	onLongPress?: (review: Review) => void;
}

function MovieReview({
	review,
	isReply = false,
	onReply,
	onLongPress
}: MovieReviewProps) {
	// Spoiler masqué tant que l'utilisateur ne l'a pas révélé
	const [revealed, setRevealed] = useState(false);
	const isMasked = review.isSpoiler && !revealed;
	const [liked, setLiked] = useState<boolean>(review.likedByMe ?? false);
	const [likes, setLikes] = useState<number>(review.likes ?? 0);
	const [pending, setPending] = useState(false);

	// Resynchronise le like et le compteur quand la liste est rechargée depuis le serveur
	useEffect(() => {
		setLiked(review.likedByMe ?? false);
		setLikes(review.likes ?? 0);
	}, [review.likedByMe, review.likes]);

	// Mise à jour immédiate de l'affichage, puis synchronisation avec le serveur
	const onToggleLike = async () => {
		if (review.id == null || pending) return;
		const prevLiked = liked;
		const prevLikes = likes;
		setLiked(!prevLiked);
		setLikes(prevLikes + (prevLiked ? -1 : 1));

		setPending(true);
		const result = await toggleReviewLike(review.id);
		setPending(false);

		if (result.success) {
			setLiked(result.liked);
			setLikes(result.likes);
		} else {
			setLiked(prevLiked);
			setLikes(prevLikes);
		}
	};

	return (
		<Pressable
			style={({ pressed }) => [
				styles.comment,
				isReply && styles.reply,
				pressed && onLongPress && styles.commentPressed
			]}
			delayLongPress={350}
			onLongPress={
				onLongPress
					? () => {
							Haptics.impactAsync(
								Haptics.ImpactFeedbackStyle.Medium
							);
							onLongPress(review);
						}
					: undefined
			}>
			<Image
				source={avatarSource(review.user?.picture)}
				style={isReply ? styles.replyPicture : styles.userPicture}
			/>

			<View style={styles.commentContent}>
				<View style={styles.commentHeader}>
					<StyledText style={styles.userName} numberOfLines={1}>
						{review.user?.username}
					</StyledText>
					<StyledText style={styles.commentMeta}>
						{timeAgo(review.createdAt)}
						{review.editedAt ? " (modifié)" : ""}
					</StyledText>
				</View>

				{isMasked ? (
					<TouchableOpacity
						style={styles.spoilerMask}
						onPress={() => setRevealed(true)}
						accessibilityRole="button"
						accessibilityLabel="Afficher le spoiler">
						<Ionicons
							name="eye-off-outline"
							size={16}
							color="#8A9BB5"
						/>
						<StyledText style={styles.spoilerMaskText}>
							Spoiler · Appuie pour afficher
						</StyledText>
					</TouchableOpacity>
				) : (
					<>
						{review.isSpoiler && (
							<StyledText style={styles.spoilerRevealedTag}>
								⚠ Spoiler
							</StyledText>
						)}
						<StyledText style={styles.commentBody}>
							{review.comment}
						</StyledText>
					</>
				)}

				{onReply && (
					<TouchableOpacity
						onPress={() => onReply(review)}
						hitSlop={8}
						style={styles.replyButton}>
						<StyledText style={styles.replyButtonText}>
							Répondre
						</StyledText>
					</TouchableOpacity>
				)}
			</View>

			<TouchableOpacity
				onPress={onToggleLike}
				hitSlop={10}
				style={styles.likeButton}
				accessibilityRole="button"
				accessibilityLabel={liked ? "Retirer le like" : "Liker"}>
				<Ionicons
					name={liked ? "heart" : "heart-outline"}
					size={isReply ? 14 : 16}
					color={liked ? LIKE_COLOR : "#8A9BB5"}
				/>
				{likes > 0 && (
					<StyledText style={styles.likeCount}>{likes}</StyledText>
				)}
			</TouchableOpacity>
		</Pressable>
	);
}

// Mémoïsé : un commentaire ne se re-rend que si ses props changent
export default React.memo(MovieReview);
