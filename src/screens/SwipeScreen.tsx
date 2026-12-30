import React, {
	useState,
	useCallback,
	useRef,
	useEffect,
	useLayoutEffect
} from "react";
import {
	View,
	Text,
	Dimensions,
	TouchableOpacity,
	PanResponder
} from "react-native";
import {
	runOnJS,
	useSharedValue,
	withSpring,
	withTiming
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { fetchMovies, postSwipe } from "../services/SwipeService";
import { postFeedback } from "../services/ReviewService";
import SwipeCard, { Movie } from "../components/swipe/SwipeCard";
import styles from "../styles/SwipeStyle";
import { Ionicons } from "@expo/vector-icons";
import MovieLoader from "../components/common/MovieLoader";
import useSessionStore from "../zustand/sessionStore";
import {
	startScreenTracking,
	endScreenTracking
} from "../services/AnalyticsService";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_OUT_DURATION = 250;
const PREFETCH_THRESHOLD = 10;

type SwipeDirection = "left" | "right" | "up";

export type SwipeProgress = { current: number; total: number };

type SwipeScreenProps = {
	/** Source des films (par défaut : films aléatoires) */
	loadMovies?: () => Promise<Movie[]>;
	/** Recharge des films quand on arrive au bout (onglet Swipe) */
	loadMore?: boolean;
	/** Un appui sur l'affiche ouvre la fiche du film */
	openDetailsOnTap?: boolean;
	/** Nom de l'écran dans les statistiques */
	screenName?: string;
	/** Affiché au-dessus des cartes */
	renderHeader?: (progress: SwipeProgress) => React.ReactNode;
	/** Affiché sous le récapitulatif de fin */
	endAction?: React.ReactNode;
	/** Affiché quand il n'y a aucun film */
	emptyAction?: React.ReactNode;
};

export default function SwipeScreen({
	loadMovies = fetchMovies,
	loadMore = true,
	openDetailsOnTap = true,
	screenName = "Swipe",
	renderHeader,
	endAction,
	emptyAction
}: SwipeScreenProps = {}) {
	const [movies, setMovies] = useState<Movie[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [loading, setLoading] = useState(true);
	const [isAnimating, setIsAnimating] = useState(false);

	const [likedCount, setLikedCount] = useState(0);
	const [dislikedCount, setDislikedCount] = useState(0);
	const [skippedCount, setSkippedCount] = useState(0);

	const router = useRouter();
	const currentUser = useSessionStore((state) => state.user);

	const translateX = useSharedValue(0);
	const translateY = useSharedValue(0);
	const dummyTranslate = useSharedValue(0);
	const nextCardScale = useSharedValue(0.9);

	const currentIndexRef = useRef(0);
	const moviesRef = useRef<Movie[]>([]);
	const tapStartTime = useRef(0);
	const isAnimatingRef = useRef(false);
	const isFetchingMoreRef = useRef(false);
	const seenMovieIdsRef = useRef<Set<number>>(new Set());

	useEffect(() => {
		startScreenTracking(screenName);

		return () => {
			endScreenTracking();
		};
	}, [screenName]);

	useEffect(() => {
		currentIndexRef.current = currentIndex;
	}, [currentIndex]);

	useEffect(() => {
		moviesRef.current = movies;
	}, [movies]);

	useEffect(() => {
		if (!loadMore) return;
		const remaining = movies.length - currentIndex;
		if (
			remaining > PREFETCH_THRESHOLD ||
			movies.length === 0 ||
			isFetchingMoreRef.current
		)
			return;

		isFetchingMoreRef.current = true;
		fetchMovies()
			.then((newMovies) => {
				const fresh = newMovies.filter(
					(m) => !seenMovieIdsRef.current.has(m.id)
				);
				fresh.forEach((m) => seenMovieIdsRef.current.add(m.id));
				if (fresh.length > 0) {
					setMovies((prev) => [...prev, ...fresh]);
				}
				isFetchingMoreRef.current = false;
			})
			.catch(() => {
				isFetchingMoreRef.current = false;
			});
	}, [currentIndex, movies.length, loadMore]);

	useEffect(() => {
		const load = async () => {
			try {
				const res = await loadMovies();
				res.forEach((m) => seenMovieIdsRef.current.add(m.id));
				setMovies(res);
			} catch (err) {
				console.error("Erreur lors du chargement des films :", err);
			} finally {
				setLoading(false);
			}
		};

		load();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useLayoutEffect(() => {
		translateX.value = 0;
		translateY.value = 0;
	}, [currentIndex, translateX, translateY]);

	// Runs on JS thread — no runOnJS needed
	const handleSwipeComplete = useCallback(
		(direction: SwipeDirection) => {
			const movie = moviesRef.current[currentIndexRef.current];
			if (!movie) return;

			const apiDirection =
				direction === "right"
					? "like"
					: direction === "left"
						? "dislike"
						: "skip";
			postSwipe(movie.id, apiDirection);

			if (apiDirection === "like" || apiDirection === "dislike") {
				const rating = apiDirection === "like" ? 8 : 2;
				postFeedback(movie.id, currentUser.id, rating);
			}

			if (direction === "right") setLikedCount((n) => n + 1);
			else if (direction === "left") setDislikedCount((n) => n + 1);
			else setSkippedCount((n) => n + 1);

			setCurrentIndex((prev) => prev + 1);
			nextCardScale.value = withTiming(0.95, { duration: 400 });
			isAnimatingRef.current = false;
			setIsAnimating(false);
		},
		[nextCardScale]
	);

	const forceSwipe = useCallback(
		(direction: SwipeDirection) => {
			if (isAnimatingRef.current) return;
			isAnimatingRef.current = true;
			setIsAnimating(true);

			const targets: Record<SwipeDirection, { x: number; y: number }> = {
				right: { x: SCREEN_WIDTH * 1.5, y: 0 },
				left: { x: -SCREEN_WIDTH * 1.5, y: 0 },
				up: { x: 0, y: -SCREEN_HEIGHT * 1.5 }
			};

			translateX.value = withTiming(targets[direction].x, {
				duration: SWIPE_OUT_DURATION
			});

			translateY.value = withTiming(
				targets[direction].y,
				{
					duration: SWIPE_OUT_DURATION
				},
				() => {
					runOnJS(handleSwipeComplete)(direction);
				}
			);
		},
		[handleSwipeComplete, translateX, translateY]
	);

	const resetPosition = useCallback(() => {
		translateX.value = withSpring(0, { damping: 15 });
		translateY.value = withSpring(0, { damping: 15 });
		nextCardScale.value = withTiming(0.95, { duration: 300 });
	}, [nextCardScale, translateX, translateY]);

	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: () => true,

			onPanResponderGrant: () => {
				tapStartTime.current = Date.now();
			},

			onPanResponderMove: (_, gesture) => {
				if (isAnimatingRef.current) return;
				translateX.value = gesture.dx;
				translateY.value = gesture.dy;

				const progress = Math.min(
					Math.sqrt(gesture.dx ** 2 + gesture.dy ** 2) /
						SWIPE_THRESHOLD,
					1
				);
				nextCardScale.value = 0.95 + 0.05 * progress;
			},

			// PanResponder callbacks are already on the JS thread — no runOnJS needed
			onPanResponderRelease: (_, gesture) => {
				if (isAnimatingRef.current) return;
				const tapDuration = Date.now() - tapStartTime.current;
				const isTab =
					Math.abs(gesture.dx) < 10 &&
					Math.abs(gesture.dy) < 10 &&
					tapDuration < 300;

				if (isTab) {
					const movie = moviesRef.current[currentIndexRef.current];
					if (!openDetailsOnTap) {
						translateX.value = 0;
						translateY.value = 0;
						return;
					}
					if (movie) {
						translateX.value = 0;
						translateY.value = 0;
						router.push({
							pathname: "/(app)/(tabs)/movie/[id]",
							params: { id: movie.id.toString() }
						});
					}
					return;
				}

				const absDx = Math.abs(gesture.dx);
				const absDy = Math.abs(gesture.dy);

				if (absDy > absDx) {
					if (gesture.dy < -SWIPE_THRESHOLD) {
						forceSwipe("up");
					} else {
						resetPosition();
					}
				} else {
					if (gesture.dx > SWIPE_THRESHOLD) {
						forceSwipe("right");
					} else if (gesture.dx < -SWIPE_THRESHOLD) {
						forceSwipe("left");
					} else {
						resetPosition();
					}
				}
			}
		})
	).current;

	const handleDislike = useCallback(() => forceSwipe("left"), [forceSwipe]);
	const handleSkip = useCallback(() => forceSwipe("up"), [forceSwipe]);
	const handleLike = useCallback(() => forceSwipe("right"), [forceSwipe]);

	const visibleMovies = movies.slice(currentIndex, currentIndex + 3);
	const hasEnded =
		!loading && currentIndex >= movies.length && movies.length > 0;
	const hasMovies =
		!loading && movies.length > 0 && currentIndex < movies.length;

	if (loading) {
		return <MovieLoader />;
	}

	const progress = {
		current: Math.min(currentIndex, movies.length),
		total: movies.length
	};
	const header = renderHeader ? (
		renderHeader(progress)
	) : (
		<View style={styles.header}>
			<Text style={styles.headerTitle}>Swipe</Text>
			{movies.length > 0 && (
				<View style={styles.counter}>
					<Text style={styles.counterText}>
						{Math.min(progress.current + 1, progress.total)} /{" "}
						{progress.total}
					</Text>
				</View>
			)}
		</View>
	);
	const openCurrentMovie = () => {
		const movie = movies[currentIndex];
		if (!movie) return;
		router.push({
			pathname: "/(app)/(tabs)/movie/[id]",
			params: { id: movie.id.toString() }
		});
	};

	if (movies.length === 0) {
		return (
			<View style={styles.container}>
				{header}
				<View style={styles.centered}>
					<Text style={styles.emptyText}>Aucun film disponible</Text>
					{emptyAction}
				</View>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			{header}
			<View style={styles.cardContainer}>
				{hasEnded ? (
					<View style={styles.centered}>
						<Text style={styles.endTitle}>C'est tout !</Text>
						<View style={styles.endStats}>
							<View style={styles.endText}>
								<Text style={styles.btnIconEndStats}>
									<Ionicons
										name="close"
										size={50}
										color="#c0d4f0"
									/>
								</Text>
								<Text
									style={[
										styles.btnLabelEndStats,
										{ color: "#c0d4f0" }
									]}>
									J'AIME PAS
								</Text>
								<Text
									style={[
										styles.LabelEndStats,
										{ color: "#c0d4f0" }
									]}>
									{dislikedCount}
								</Text>
							</View>
							<View style={styles.endText}>
								<Text style={styles.btnIconEndStats}>
									<Ionicons
										name="eye-off"
										size={50}
										color="#a8b8f8"
									/>
								</Text>
								<Text
									style={[
										styles.btnLabelEndStats,
										{ color: "#a8b8f8" }
									]}>
									PAS VU
								</Text>
								<Text
									style={[
										styles.LabelEndStats,
										{ color: "#a8b8f8" }
									]}>
									{skippedCount}
								</Text>
							</View>
							<View style={styles.endText}>
								<Text style={styles.btnIconEndStats}>
									<Ionicons
										name="heart"
										size={50}
										color="#ff8a80"
									/>
								</Text>
								<Text
									style={[
										styles.btnLabelEndStats,
										{ color: "#ff8a80" }
									]}>
									J'AIME
								</Text>
								<Text
									style={[
										styles.LabelEndStats,
										{ color: "#ff8a80" }
									]}>
									{likedCount}
								</Text>
							</View>
						</View>
						{endAction}
					</View>
				) : (
					[...visibleMovies].reverse().map((movie, ReverseIndex) => {
						const index = visibleMovies.length - 1 - ReverseIndex;
						return (
							<SwipeCard
								key={`${movie.id}-${currentIndex + index}`}
								movie={movie}
								index={index}
								totalCards={visibleMovies.length}
								panHandlers={
									index === 0 ? panResponder.panHandlers : {}
								}
								translateX={
									index === 0 ? translateX : dummyTranslate
								}
								translateY={
									index === 0 ? translateY : dummyTranslate
								}
								nextCardScale={
									index === 1 ? nextCardScale : dummyTranslate
								}
							/>
						);
					})
				)}
			</View>

			{hasMovies && (
				<View style={styles.buttonContainer}>
					<TouchableOpacity
						style={styles.dislikeBtn}
						onPress={handleDislike}
						disabled={isAnimating}
						activeOpacity={0.8}
						accessibilityRole="button"
						accessibilityLabel="Je n'aime pas">
						<Ionicons name="close" size={28} color="#FFFFFF" />
					</TouchableOpacity>

					{/* « Pas vu » au-dessus des infos : comme le swipe vers le haut */}
					<View style={styles.middleColumn}>
						<TouchableOpacity
							style={styles.skipBtn}
							onPress={handleSkip}
							disabled={isAnimating}
							activeOpacity={0.8}
							accessibilityRole="button"
							accessibilityLabel="Pas vu (comme un swipe vers le haut)">
							<Ionicons
								name="chevron-up"
								size={14}
								color="#a8b8f8"
							/>
							<Ionicons
								name="eye-off-outline"
								size={20}
								color="#c0d4f0"
							/>
						</TouchableOpacity>

						{openDetailsOnTap && (
							<TouchableOpacity
								style={styles.infoBtn}
								onPress={openCurrentMovie}
								disabled={isAnimating}
								activeOpacity={0.8}
								accessibilityRole="button"
								accessibilityLabel="Voir la fiche du film">
								<Ionicons
									name="information-circle-outline"
									size={22}
									color="#c0d4f0"
								/>
							</TouchableOpacity>
						)}
					</View>

					<TouchableOpacity
						style={styles.likeBtn}
						onPress={handleLike}
						disabled={isAnimating}
						activeOpacity={0.8}
						accessibilityRole="button"
						accessibilityLabel="J'aime">
						<Ionicons name="heart" size={28} color="#FFFFFF" />
					</TouchableOpacity>
				</View>
			)}
		</View>
	);
}
