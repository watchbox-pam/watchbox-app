import React, { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import StyledText from "@/src/components/common/StyledText";
import { useFocusEffect } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import StarsRatings from "@/src/components/rating/StarsRatings";
import {
	getMyRating,
	postRating,
	ReviewTarget
} from "@/src/services/ReviewService";
import useSessionStore, { SessionStore } from "@/src/zustand/sessionStore";
import styles from "@/src/styles/MovieRatingStyle";

// Délai après le dernier mouvement du doigt avant d'enregistrer la note
const SAVE_DELAY_MS = 700;

interface MovieRatingProps {
	// Film, série, saison ou épisode noté (à mémoriser avec useMemo chez l'appelant)
	target: ReviewTarget;
}

/**
 * Note (5 étoiles, par demi-étoile), enregistrée automatiquement.
 * Affiche la note déjà donnée par l'utilisateur.
 */
const MovieRating: React.FC<MovieRatingProps> = ({ target }) => {
	const userId = useSessionStore((state: SessionStore) => state.user?.id);
	// Note sur 5 affichée ; le backend la stocke sur 10
	const [rating, setRating] = useState<number | null>(null);
	// Dernière note enregistrée, pour revenir en arrière si l'envoi échoue
	const savedRating = useRef<number | null>(null);
	const pending = useRef<number | null>(null);
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

	useFocusEffect(
		useCallback(() => {
			let active = true;
			getMyRating(target).then((value) => {
				if (!active || pending.current !== null) return;
				const onFive = value !== null ? value / 2 : null;
				savedRating.current = onFive;
				setRating(onFive);
			});
			return () => {
				active = false;
			};
		}, [target])
	);

	const save = useCallback(
		async (value: number) => {
			pending.current = null;
			if (!userId || value === savedRating.current) return;
			const result = await postRating(target, userId, value * 2);
			if (result.success) {
				savedRating.current = value;
			} else {
				setRating(savedRating.current);
				Toast.show({
					type: "error",
					text1: "Impossible d'enregistrer ta note"
				});
			}
		},
		[target, userId]
	);

	// Pendant que le doigt glisse sur les étoiles, on n'envoie que la note finale
	const onChange = (value: number) => {
		setRating(value);
		pending.current = value;
		if (timer.current) clearTimeout(timer.current);
		timer.current = setTimeout(() => save(value), SAVE_DELAY_MS);
	};

	// En quittant l'écran, enregistre une note pas encore envoyée
	const saveRef = useRef(save);
	saveRef.current = save;
	useEffect(
		() => () => {
			if (timer.current) clearTimeout(timer.current);
			if (pending.current !== null) saveRef.current(pending.current);
		},
		[]
	);

	const noun =
		target.kind === "movie"
			? "ce film"
			: target.episode != null
				? "cet épisode"
				: target.season != null
					? "cette saison"
					: "cette série";
	const hint =
		rating === null
			? `Tu n'as pas encore noté ${noun}. Touche une étoile pour le noter.`
			: "Ta note est enregistrée. Touche les étoiles pour la modifier.";

	return (
		<View style={styles.container} testID="movie-rating">
			<StyledText style={styles.title}>Ta note</StyledText>
			<Text style={styles.hint}>{hint}</Text>
			<StarsRatings
				value={rating}
				onChange={onChange}
				size={40}
				bordered={false}
			/>
		</View>
	);
};

export default MovieRating;
