import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	Animated,
	Dimensions,
	Keyboard,
	Platform,
	StatusBar,
	StyleSheet,
	TextInput,
	TouchableOpacity,
	View
} from "react-native";
import { Portal } from "react-native-paper";
import Reanimated, {
	useAnimatedKeyboard,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from "react-native-reanimated";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import CommentSection from "@/src/components/CommentSection";
import StarsRatings from "@/src/components/StarsRatings";
import StyledText from "@/src/components/StyledText";
import { createReview, getReviewsByMedia } from "@/src/services/ReviewService";
import useSessionStore from "@/src/zustand/sessionStore";
import Review from "@/src/models/Review";
import commentaryStyles from "@/src/styles/CommentaryStyle";

const INPUT_BAR_HEIGHT = 64;

interface MovieCommentsProps {
	mediaId: string;
	// Position de scroll de la ScrollView parente (Animated.Value branché sur son onScroll)
	scrollY: Animated.Value;
}

/**
 * Section commentaires à placer en bas d'une ScrollView.
 * Affiche la liste des commentaires et une barre de saisie fixée en bas de l'écran,
 * visible uniquement quand la section est à l'écran.
 * Doit être rendu sous un Provider react-native-paper (pour le Portal).
 */
const MovieComments: React.FC<MovieCommentsProps> = ({ mediaId, scrollY }) => {
	const currentUser = useSessionStore((state: any) => state.user);

	const [reviews, setReviews] = useState<Review[]>([]);
	const [comment, setComment] = useState("");
	// Note de 0.5 à 5 (par demi-étoile), envoyée avec le commentaire
	const [rating, setRating] = useState<number | null>(null);
	const [sending, setSending] = useState(false);
	const [isInputVisible, setIsInputVisible] = useState(false);
	const [isFocused, setIsFocused] = useState(false);
	// Commentaire auquel on est en train de répondre (null = nouveau commentaire)
	const [replyTo, setReplyTo] = useState<Review | null>(null);
	// Fil de réponses à déplier après l'envoi d'une réponse
	const [expandedThreadId, setExpandedThreadId] = useState<number | null>(
		null
	);

	const sectionRef = useRef<View>(null);
	const inputRef = useRef<TextInput>(null);
	const overlayRef = useRef<View>(null);
	// Bas de la zone visible de l'écran (au-dessus de la barre de navigation)
	const screenBottom = useRef(Dimensions.get("window").height);
	// Espace entre le bas de la zone visible et le bas physique de l'écran
	// (barre de navigation de l'app + barre système)
	const gapBelow = useSharedValue(0);
	const slide = useSharedValue(0);

	// Hauteur réelle du clavier, lue depuis les insets système (fiable sur tous les téléphones)
	const keyboard = useAnimatedKeyboard();

	// La barre de saisie n'est visible que lorsque la section est à l'écran
	// (le texte et la note en cours sont conservés quand elle disparaît)
	const showInput = isInputVisible;
	const canSend = (comment.trim() !== "" || rating !== null) && !sending;

	const inputBarStyle = useAnimatedStyle(() => ({
		// Place la barre juste au-dessus du clavier, en suivant son animation
		bottom: Math.max(0, keyboard.height.value - gapBelow.value),
		opacity: slide.value,
		transform: [{ translateY: (1 - slide.value) * INPUT_BAR_HEIGHT }]
	}));

	const fetchReviews = useCallback(async () => {
		const result = await getReviewsByMedia(parseInt(mediaId));
		if (result.success) setReviews(result.data);
	}, [mediaId]);

	useFocusEffect(
		useCallback(() => {
			fetchReviews();
		}, [fetchReviews])
	);

	// Détermine si la section commentaires est (au moins en partie) à l'écran
	const checkVisibility = useCallback(() => {
		sectionRef.current?.measureInWindow((_x, y, _w, height) => {
			const visible = y < screenBottom.current && y + height > 0;
			setIsInputVisible((prev) => (prev === visible ? prev : visible));
		});
	}, []);

	useEffect(() => {
		const id = scrollY.addListener(checkVisibility);
		return () => scrollY.removeListener(id);
	}, [scrollY, checkVisibility]);

	useEffect(() => {
		slide.value = withTiming(showInput ? 1 : 0, { duration: 200 });
	}, [showInput, slide]);

	// Ferme le clavier si la section sort de l'écran pendant la saisie
	useEffect(() => {
		if (!showInput && isFocused) Keyboard.dismiss();
	}, [showInput, isFocused]);

	// « Répondre » : prépare la réponse avec la mention, comme Instagram
	const startReply = useCallback((review: Review) => {
		setReplyTo(review);
		const username = review.user?.username;
		setComment(username ? `@${username} ` : "");
		inputRef.current?.focus();
	}, []);

	// Annule la réponse en ne retirant que la mention, pas le texte tapé
	const cancelReply = () => {
		const mention = `@${replyTo?.user?.username} `;
		setComment((c) =>
			c.startsWith(mention) ? c.slice(mention.length) : c
		);
		setReplyTo(null);
	};

	const sendComment = async () => {
		const text = comment.trim();
		if ((!text && rating === null) || sending) return;

		setSending(true);
		const result = await createReview({
			userId: currentUser.id,
			mediaId,
			// Le backend stocke la note sur 10
			rating: rating !== null ? rating * 2 : null,
			comment: text || null,
			isSpoiler: false,
			parentId: text && replyTo ? replyTo.id : null
		});
		setSending(false);

		if (result.success) {
			if (text && replyTo) {
				// Le backend rattache toujours au commentaire principal
				setExpandedThreadId(replyTo.parentId ?? replyTo.id ?? null);
			}
			setComment("");
			setRating(null);
			setReplyTo(null);
			// Ferme le clavier une fois le message envoyé
			Keyboard.dismiss();
			fetchReviews();
		} else {
			Toast.show({
				type: "error",
				text1: "Erreur",
				text2: "Échec de l'envoi du commentaire"
			});
		}
	};

	return (
		<View
			ref={sectionRef}
			onLayout={checkVisibility}
			style={[commentaryStyles.container, styles.section]}>
			<View style={styles.ratingHeader}>
				<StarsRatings
					value={rating}
					onChange={setRating}
					size={40}
					bordered={false}
				/>
			</View>

			{reviews.length > 0 ? (
				<CommentSection
					isMyComments={false}
					reviews={reviews}
					onReply={startReply}
					expandedThreadId={expandedThreadId}
				/>
			) : (
				<StyledText style={commentaryStyles.coms}>
					Aucun commentaire
				</StyledText>
			)}

			<Portal>
				<View
					ref={overlayRef}
					pointerEvents="box-none"
					style={styles.overlay}
					onLayout={() =>
						overlayRef.current?.measureInWindow(
							(_x, y, _w, height) => {
								screenBottom.current = y + height;
								// Sur Android, measureInWindow compte à partir du bas de la
								// barre d'état : on la rajoute pour avoir la position réelle à l'écran
								const statusBarOffset =
									Platform.OS === "android"
										? (StatusBar.currentHeight ?? 0)
										: 0;
								gapBelow.value =
									Dimensions.get("screen").height -
									(y + height + statusBarOffset);
							}
						)
					}>
					<Reanimated.View
						pointerEvents={showInput ? "auto" : "none"}
						style={[styles.inputBar, inputBarStyle]}>
						{replyTo && (
							<View style={styles.replyBanner}>
								<StyledText
									style={styles.replyBannerText}
									numberOfLines={1}>
									Réponse à @{replyTo.user?.username}
								</StyledText>
								<TouchableOpacity
									onPress={cancelReply}
									hitSlop={10}
									accessibilityLabel="Annuler la réponse">
									<Ionicons
										name="close"
										size={18}
										color="#8A9BB5"
									/>
								</TouchableOpacity>
							</View>
						)}
						<View style={styles.inputRow}>
							<TextInput
								ref={inputRef}
								value={comment}
								onChangeText={setComment}
								placeholder={
									replyTo
										? "Ajouter une réponse..."
										: "Ajouter un commentaire..."
								}
								placeholderTextColor="#8A9BB5"
								style={styles.input}
								multiline
								onFocus={() => setIsFocused(true)}
								onBlur={() => setIsFocused(false)}
							/>
							<TouchableOpacity
								onPress={sendComment}
								disabled={!canSend}
								style={[
									styles.sendButton,
									!canSend && styles.sendButtonDisabled
								]}>
								{sending ? (
									<ActivityIndicator
										color="#fff"
										size="small"
									/>
								) : (
									<Ionicons
										name="send"
										size={18}
										color="#fff"
									/>
								)}
							</TouchableOpacity>
						</View>
					</Reanimated.View>
				</View>
			</Portal>
		</View>
	);
};

const styles = StyleSheet.create({
	ratingHeader: {
		alignItems: "center",
		padding: 20
	},
	section: {
		// Laisse la place à la barre de saisie pour ne pas masquer le dernier commentaire
		paddingBottom: INPUT_BAR_HEIGHT + 16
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

export default MovieComments;
