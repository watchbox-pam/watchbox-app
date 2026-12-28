import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	Image,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
	RefreshControl
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import YoutubePlayer from "react-native-youtube-iframe";
import { Provider } from "react-native-paper";
import {
	startScreenTracking,
	endScreenTracking,
	trackMovieOpened
} from "@/src/services/AnalyticsService";

import { usePlaylistActions } from "@/src/hooks/usePlaylistActions";
import { useQuickPlaylist } from "@/src/hooks/useQuickPlaylist";
import StyledText from "@/src/components/common/StyledText";
import CarouselProviders from "@/src/components/carousel/CarouselProviders";
import CarouselCasting from "@/src/components/carousel/CarouselCasting";

import styles, { COLORS } from "@/src/styles/MovieScreenStyle";
import MovieComments from "@/src/components/comments/MovieComments";
import MovieRating from "@/src/components/rating/MovieRating";
import { fetchMovieDetails } from "@/src/services/MovieDetailService";
import useSessionStore from "../zustand/sessionStore";
import { ErrorMessage } from "../components/common/ErrorMessage";
import PlaylistPickerModal from "../components/playlist/PlaylistPickerModal";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";

const TMDB_IMAGE = "https://image.tmdb.org/t/p/original";
const OVERVIEW_LINES = 4;

// Durée au format « 1 h 55 »
const formatRuntime = (minutes: number) => {
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	return hours > 0
		? `${hours} h ${String(rest).padStart(2, "0")}`
		: `${rest} min`;
};

export default function MovieScreen() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [overviewExpanded, setOverviewExpanded] = useState(false);
	const { id }: { id: string } = useLocalSearchParams();
	const insets = useSafeAreaInsets();
	const navigation = useNavigation();

	const goBack = () => {
		if (navigation.canGoBack()) router.back();
		else router.push("/(app)/(tabs)");
	};

	const [media, setMedia] = useState<undefined | MovieProps>();
	const movieId = Array.isArray(id) ? id[0] : id;
	const reviewTarget = useMemo(
		() => ({ kind: "movie" as const, id: parseInt(movieId) }),
		[movieId]
	);

	// Position de scroll, utilisée par MovieComments pour afficher/masquer sa barre de saisie
	const scrollY = useRef(new Animated.Value(0)).current;
	const scrollRef = useRef<ScrollView>(null);
	const trailerY = useRef(0);

	const currentUser = useSessionStore((state: any) => state.user);

	const [refreshing, setRefreshing] = useState(false);
	const onRefresh = useCallback(() => {
		setRefreshing(true);
	}, []);

	const handleRetry = useCallback(() => {
		setError(false);
		setRefreshing(true);
	}, []);

	useEffect(() => {
		startScreenTracking("MovieDetail");

		return () => {
			endScreenTracking();
		};
	}, []);

	const fetchData = async () => {
		try {
			setLoading(true);

			const response = await fetchMovieDetails(+id);
			if (response.success && response.data) {
				setMedia(response.data);
				await trackMovieOpened(
					response.data.id ?? id,
					response.data.title
				);
			} else {
				setError(true);
			}
		} catch (e) {
			console.error(e);
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	const playlistActions = usePlaylistActions(Number(id));
	const favorite = useQuickPlaylist("Favoris", Number(movieId));
	const seen = useQuickPlaylist("Historique", Number(movieId));

	useEffect(() => {
		const userId = currentUser && currentUser.id;

		if (userId && typeof userId === "string") {
			fetchData();
		} else {
			setError(true);
			setLoading(false);
		}
		if (refreshing) {
			setRefreshing(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [id, currentUser, refreshing]);

	const scrollToTrailer = () => {
		scrollRef.current?.scrollTo({
			y: Math.max(trailerY.current - 16, 0),
			animated: true
		});
	};

	if (error) {
		return <ErrorMessage onRetry={handleRetry} />;
	}

	if (loading) {
		return (
			<View style={styles.loading} testID="loading">
				<WatchboxLoader />
			</View>
		);
	}

	const year = media?.release_date
		? new Date(media.release_date).getFullYear()
		: null;
	const genres: string[] = media?.genres
		? media.genres.map((genre: any) => genre.name ?? genre)
		: [];
	const hasTrailer = !!media?.video_key;

	const actions = [
		{
			label: "Favori",
			icon: favorite.active ? "heart" : "heart-outline",
			color: favorite.active ? COLORS.accent : COLORS.text,
			onPress: favorite.toggle,
			selected: favorite.active
		},
		{
			label: seen.active ? "Vu ✓" : "Vu",
			icon: seen.active ? "eye" : "eye-outline",
			color: seen.active ? COLORS.seen : COLORS.text,
			onPress: seen.toggle,
			selected: seen.active
		},
		{
			label: "Bande-annonce",
			icon: "film-outline",
			color: COLORS.text,
			onPress: scrollToTrailer,
			disabled: !hasTrailer
		},
		{
			label: "Partager",
			icon: "share-social-outline",
			color: COLORS.text,
			onPress: playlistActions.onShare
		}
	] as const;

	return (
		<Provider>
			<ScrollView
				ref={scrollRef}
				style={styles.container}
				contentContainerStyle={styles.content}
				overScrollMode="never"
				scrollEventThrottle={16}
				onScroll={Animated.event(
					[{ nativeEvent: { contentOffset: { y: scrollY } } }],
					{ useNativeDriver: false }
				)}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
					/>
				}>
				{/* Bannière */}
				<View style={styles.banner}>
					{media?.backdrop_path ? (
						<Image
							testID="movie-banner"
							source={{ uri: TMDB_IMAGE + media.backdrop_path }}
							style={styles.bannerImage}
						/>
					) : (
						<View
							testID="movie-banner"
							style={styles.bannerPlaceholder}
						/>
					)}
					<LinearGradient
						colors={[
							"rgba(10,30,56,0.35)",
							"rgba(10,30,56,0)",
							"rgba(10,30,56,0.85)",
							COLORS.background
						]}
						locations={[0, 0.35, 0.82, 1]}
						style={styles.bannerGradient}
					/>
					<View
						style={[
							styles.header,
							{ top: Math.max(insets.top - 8, 8) }
						]}>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={goBack}
							accessibilityRole="button"
							accessibilityLabel="Retour">
							<Ionicons
								name="arrow-back"
								size={22}
								color={COLORS.text}
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={playlistActions.openModal}
							accessibilityRole="button"
							accessibilityLabel="Ajouter à une playlist">
							<Ionicons
								name="add"
								size={24}
								color={COLORS.text}
							/>
						</TouchableOpacity>
					</View>
				</View>

				{/* Affiche + titre */}
				<View style={styles.hero}>
					<Image
						testID="movie-poster"
						source={{ uri: TMDB_IMAGE + media?.poster_path }}
						style={styles.poster}
					/>
					<View style={styles.heroInfo} testID="movie-info">
						<StyledText
							style={styles.title}
							numberOfLines={3}
							adjustsFontSizeToFit>
							{media?.title}
						</StyledText>
						<View style={styles.metaRow}>
							<Text style={styles.metaText}>
								{[
									year,
									media?.runtime
										? formatRuntime(Number(media.runtime))
										: null
								]
									.filter(Boolean)
									.join("  ·  ")}
							</Text>
							{media?.age_restriction ? (
								<View style={styles.ageTag}>
									<Text style={styles.ageText}>
										{media.age_restriction === "TP"
											? "Tout public"
											: String(
													media.age_restriction
												).replace(/\+?$/, "+")}
									</Text>
								</View>
							) : null}
						</View>
					</View>
				</View>

				{/* Genres en pastilles */}
				{genres.length > 0 && (
					<View style={styles.genres} testID="movie-tags">
						{genres.map((genre) => (
							<View key={genre} style={styles.genrePill}>
								<Text style={styles.genreText}>{genre}</Text>
							</View>
						))}
					</View>
				)}

				{/* Favori / Vu / Bande-annonce / Partager */}
				<View style={styles.actions}>
					{actions.map((action) => {
						const disabled =
							"disabled" in action && action.disabled;
						return (
							<TouchableOpacity
								key={action.label}
								style={[
									styles.action,
									disabled && styles.actionDisabled
								]}
								onPress={action.onPress}
								disabled={disabled}
								activeOpacity={0.7}
								accessibilityRole="button"
								accessibilityLabel={action.label}
								accessibilityState={{
									selected:
										"selected" in action
											? action.selected
											: undefined,
									disabled
								}}>
								<Ionicons
									name={action.icon}
									size={26}
									color={action.color}
								/>
								<Text
									style={styles.actionLabel}
									numberOfLines={1}>
									{action.label}
								</Text>
							</TouchableOpacity>
						);
					})}
				</View>

				<View style={styles.divider} />

				{/* Où regarder */}
				{media?.providers && media.providers.length > 0 ? (
					<View style={styles.section}>
						<StyledText style={styles.sectionTitle}>
							Où regarder ?
						</StyledText>
						<CarouselProviders
							providers={media.providers}
							link={media.providers_link}
							testID="carousel-providers"
						/>
					</View>
				) : null}

				{/* Synopsis */}
				<View style={styles.section}>
					<StyledText style={styles.sectionTitle}>
						Synopsis
					</StyledText>
					<View testID="movie-overview">
						<Text
							style={styles.overview}
							numberOfLines={
								overviewExpanded ? undefined : OVERVIEW_LINES
							}>
							{media?.overview
								? media.overview
								: "Aucune description disponible pour ce film."}
						</Text>
					</View>
					{media?.overview && media.overview.length > 180 ? (
						<Text
							style={styles.readMore}
							onPress={() => setOverviewExpanded((v) => !v)}
							accessibilityRole="button">
							{overviewExpanded ? "Réduire" : "Lire la suite"}
						</Text>
					) : null}
				</View>

				<MovieRating target={reviewTarget} />

				{/* Bande-annonce */}
				{hasTrailer ? (
					<View
						style={styles.section}
						testID="movie-video"
						onLayout={(e) => {
							trailerY.current = e.nativeEvent.layout.y;
						}}>
						<StyledText style={styles.sectionTitle}>
							Bande-annonce
						</StyledText>
						<YoutubePlayer
							height={200}
							play={false}
							videoId={media?.video_key}
						/>
					</View>
				) : null}

				{/* Casting */}
				<View style={styles.section}>
					<StyledText style={styles.sectionTitle}>Casting</StyledText>
					<CarouselCasting
						cast={media?.casting}
						testID="carousel-casting"
					/>

					<View style={styles.people}>
						{media?.director && (
							<View testID="movie-director">
								<StyledText style={styles.sectionTitle}>
									Réalisateur
								</StyledText>
								<CarouselCasting cast={[media?.director]} />
							</View>
						)}

						{media?.composer && (
							<View testID="movie-composer">
								<StyledText style={styles.sectionTitle}>
									Compositeur
								</StyledText>
								<CarouselCasting cast={[media?.composer]} />
							</View>
						)}
					</View>
				</View>
				<MovieComments target={reviewTarget} scrollY={scrollY} />
			</ScrollView>

			{/* Modal sélection playlist (bouton + en haut à droite) */}
			<PlaylistPickerModal actions={playlistActions} />
		</Provider>
	);
}

export type MovieProps = {
	id?: number;
	backdrop_path: string;
	poster_path: string;
	title: string;
	age_restriction: string;
	runtime: string;
	release_date: number;
	genres: string[];
	providers:
		| {
				provider_id: number;
				provider_name: string;
				logo_path: string;
				display_priority: number;
		  }[]
		| null;
	providers_link: string | null;
	overview: string;
	casting: {
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
		cast_id: number;
		character: string;
		credit_id: string;
		order: number;
	}[];
	director: {
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
		credit_id: string;
		department: number;
		job: string;
	};
	composer: {
		adult: boolean;
		gender: number;
		id: number;
		known_for_department: string;
		name: string;
		original_name: string;
		popularity: number;
		profile_path: string;
		credit_id: string;
		department: number;
		job: string;
	};
	video: string;
	video_key: string;
};
