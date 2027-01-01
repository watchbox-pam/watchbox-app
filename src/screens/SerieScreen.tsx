import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	FlatList,
	Image,
	Pressable,
	RefreshControl,
	ScrollView,
	Text,
	TouchableOpacity,
	View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import YoutubePlayer from "react-native-youtube-iframe";
import { Provider } from "react-native-paper";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/AnalyticsService";

import StyledText from "@/src/components/common/StyledText";
import CarouselProviders from "@/src/components/carousel/CarouselProviders";
import CarouselCasting from "@/src/components/carousel/CarouselCasting";

// Même mise en page que la fiche film ; styles propres aux séries dans SerieDetailStyle
import styles, { COLORS } from "@/src/styles/MovieScreenStyle";
import serieStyles from "@/src/styles/SerieDetailStyle";
import { fetchSerieDetails } from "@/src/services/SerieDetailService";
import useSessionStore from "../zustand/sessionStore";
import { ErrorMessage } from "../components/common/ErrorMessage";
import useWatchedEpisodes from "@/src/hooks/useWatchedEpisodes";
import { usePlaylistActions } from "@/src/hooks/usePlaylistActions";
import { useQuickPlaylist } from "@/src/hooks/useQuickPlaylist";
import PlaylistPickerModal from "../components/playlist/PlaylistPickerModal";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";
import MovieRating from "@/src/components/rating/MovieRating";
import MovieComments from "@/src/components/comments/MovieComments";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/original";
const OVERVIEW_LINES = 4;

export default function SerieScreen() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [overviewExpanded, setOverviewExpanded] = useState(false);
	const { id }: { id: string } = useLocalSearchParams();
	const insets = useSafeAreaInsets();
	const navigation = useNavigation();

	const [serie, setSerie] = useState<undefined | SerieProps>();
	const { watched, countInSeason } = useWatchedEpisodes(+id);
	const playlistActions = usePlaylistActions(Number(id), "tv");
	const favorite = useQuickPlaylist("Favoris", Number(id), "tv");
	const seen = useQuickPlaylist("Historique", Number(id), "tv");
	const reviewTarget = useMemo(
		() => ({ kind: "tv" as const, id: Number(id) }),
		[id]
	);
	// Scroll position, used by MovieComments to show / hide its input bar
	const scrollY = useRef(new Animated.Value(0)).current;
	const scrollRef = useRef<ScrollView>(null);
	const sectionY = useRef<{ seasons: number; trailer: number }>({
		seasons: 0,
		trailer: 0
	});

	// Specials (season 0) are not listed, so they don't count in the progress
	const totalEpisodes = (serie?.seasons ?? []).reduce(
		(total, season) => total + season.episode_count,
		0
	);
	const watchedTotal = watched.filter((w) => w.season_number > 0).length;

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
		startScreenTracking("SerieDetail");

		return () => {
			endScreenTracking();
		};
	}, []);

	const fetchData = async () => {
		try {
			setLoading(true);

			const response = await fetchSerieDetails(+id);
			if (response.success && response.data) {
				setSerie(response.data);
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

	const goBack = () => {
		if (navigation.canGoBack()) router.back();
		else router.push("/(app)/(tabs)");
	};

	const scrollTo = (section: "seasons" | "trailer") => {
		scrollRef.current?.scrollTo({
			y: Math.max(sectionY.current[section] - 16, 0),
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

	const hasSeasons = !!serie?.seasons && serie.seasons.length > 0;
	const hasTrailer = !!serie?.video_key;
	const meta = [formatAirYears(serie), formatSeasonsAndEpisodes(serie)]
		.filter(Boolean)
		.join("  ·  ");

	const actions = [
		{
			label: "Favori",
			icon: favorite.active ? "heart" : "heart-outline",
			color: favorite.active ? COLORS.accent : COLORS.text,
			onPress: favorite.toggle,
			disabled: false
		},
		{
			// Comme sur la fiche film : ajout / retrait rapide de l'Historique
			label: seen.active ? "Vu ✓" : "Vu",
			icon: seen.active ? "eye" : "eye-outline",
			color: seen.active ? COLORS.seen : COLORS.text,
			onPress: seen.toggle,
			disabled: false
		},
		{
			label: "Saisons",
			icon: "albums-outline",
			color: COLORS.text,
			onPress: () => scrollTo("seasons"),
			disabled: !hasSeasons
		},
		{
			label: "Vidéo", // « Bande-annonce » serait coupé avec 5 boutons
			icon: "film-outline",
			color: COLORS.text,
			onPress: () => scrollTo("trailer"),
			disabled: !hasTrailer
		},
		{
			label: "Partager",
			icon: "share-social-outline",
			color: COLORS.text,
			onPress: playlistActions.onShare,
			disabled: false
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
					{serie?.backdrop_path ? (
						<Image
							testID="serie-banner"
							source={{
								uri: TMDB_IMAGE_URL + serie.backdrop_path
							}}
							style={styles.bannerImage}
						/>
					) : (
						<View
							testID="serie-banner"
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
						testID="serie-poster"
						source={{ uri: TMDB_IMAGE_URL + serie?.poster_path }}
						style={styles.poster}
					/>
					<View style={styles.heroInfo} testID="serie-info">
						<StyledText
							style={styles.title}
							numberOfLines={3}
							adjustsFontSizeToFit>
							{serie?.name}
						</StyledText>
						<View style={styles.metaRow}>
							{meta ? (
								<Text
									style={[
										styles.metaText,
										{ flexShrink: 1 }
									]}>
									{meta}
								</Text>
							) : null}
							{serie?.age_restriction ? (
								<View style={styles.ageTag}>
									<Text style={styles.ageText}>
										{String(serie.age_restriction).replace(
											/\+?$/,
											"+"
										)}
									</Text>
								</View>
							) : null}
						</View>
						{watchedTotal > 0 && totalEpisodes > 0 && (
							<Text
								style={serieStyles.watchedProgress}
								testID="serie-watched">
								{`${watchedTotal} / ${totalEpisodes} épisodes vus`}
							</Text>
						)}
					</View>
				</View>

				{/* Genres en pastilles */}
				{serie?.genres && serie.genres.length > 0 && (
					<View style={styles.genres} testID="serie-tags">
						{serie.genres.map((genre) => (
							<View key={genre.id} style={styles.genrePill}>
								<Text style={styles.genreText}>
									{genre.name}
								</Text>
							</View>
						))}
					</View>
				)}

				{/* Favori / Vu / Saisons / Vidéo / Partager */}
				<View style={styles.actions}>
					{actions.map((action) => (
						<TouchableOpacity
							key={action.label}
							style={[
								styles.action,
								action.disabled && styles.actionDisabled
							]}
							onPress={action.onPress}
							disabled={action.disabled}
							activeOpacity={0.7}
							accessibilityRole="button"
							accessibilityLabel={action.label}
							accessibilityState={{
								disabled: action.disabled,
								selected:
									action.label === "Favori"
										? favorite.active
										: action.label.startsWith("Vu")
											? seen.active
											: undefined
							}}>
							<Ionicons
								name={action.icon}
								size={26}
								color={action.color}
							/>
							<Text style={styles.actionLabel} numberOfLines={1}>
								{action.label}
							</Text>
						</TouchableOpacity>
					))}
				</View>

				<View style={styles.divider} />

				{/* Où regarder */}
				{serie?.providers && serie.providers.length > 0 ? (
					<View style={styles.section}>
						<StyledText style={styles.sectionTitle}>
							Où regarder ?
						</StyledText>
						<CarouselProviders
							providers={serie.providers}
							link={serie.providers_link}
							testID="carousel-providers"
						/>
					</View>
				) : null}

				{/* Synopsis */}
				<View style={styles.section}>
					<StyledText style={styles.sectionTitle}>
						Synopsis
					</StyledText>
					<View testID="serie-overview">
						<Text
							style={styles.overview}
							numberOfLines={
								overviewExpanded ? undefined : OVERVIEW_LINES
							}>
							{serie?.overview ||
								"Aucune description disponible pour cette série."}
						</Text>
					</View>
					{serie?.overview && serie.overview.length > 180 ? (
						<Text
							style={styles.readMore}
							onPress={() => setOverviewExpanded((v) => !v)}
							accessibilityRole="button">
							{overviewExpanded ? "Réduire" : "Lire la suite"}
						</Text>
					) : null}
				</View>

				<MovieRating target={reviewTarget} />

				{/* Saisons (comme aujourd'hui : affiche, épisodes, avancement) */}
				{hasSeasons && serie && (
					<View
						style={styles.section}
						testID="serie-seasons"
						onLayout={(e) => {
							sectionY.current.seasons = e.nativeEvent.layout.y;
						}}>
						<StyledText style={styles.sectionTitle}>
							Saisons
						</StyledText>
						<FlatList
							data={serie.seasons}
							horizontal
							showsHorizontalScrollIndicator={false}
							keyExtractor={(season) => season.id.toString()}
							renderItem={({ item: season }) => {
								const seen = countInSeason(
									season.season_number
								);
								const complete =
									seen > 0 && seen >= season.episode_count;
								return (
									<Pressable
										style={({ pressed }) => [
											serieStyles.seasonItem,
											pressed && { opacity: 0.8 }
										]}
										accessibilityRole="button"
										onPress={() =>
											router.push({
												pathname:
													"/(app)/(tabs)/serie/[id]/season/[number]",
												params: {
													id: serie.id.toString(),
													number: season.season_number.toString()
												}
											})
										}>
										{season.poster_path ? (
											<Image
												source={{
													uri:
														TMDB_IMAGE_URL +
														season.poster_path
												}}
												style={[
													serieStyles.seasonPoster,
													complete &&
														serieStyles.seasonPosterComplete
												]}
											/>
										) : (
											<View
												style={[
													serieStyles.seasonPoster,
													complete &&
														serieStyles.seasonPosterComplete
												]}
											/>
										)}
										<Text
											style={serieStyles.seasonName}
											numberOfLines={1}>
											{season.name}
										</Text>
										<Text
											style={serieStyles.seasonEpisodes}>
											{`${season.episode_count} épisode${season.episode_count > 1 ? "s" : ""}`}
										</Text>
										{seen > 0 && (
											<Text
												style={
													serieStyles.seasonWatched
												}>
												{complete
													? "✓ Vue"
													: `${seen} / ${season.episode_count} vus`}
											</Text>
										)}
									</Pressable>
								);
							}}
						/>
					</View>
				)}

				{/* Bande-annonce */}
				{hasTrailer ? (
					<View
						style={styles.section}
						testID="serie-video"
						onLayout={(e) => {
							sectionY.current.trailer = e.nativeEvent.layout.y;
						}}>
						<StyledText style={styles.sectionTitle}>
							Bande-annonce
						</StyledText>
						<YoutubePlayer
							height={200}
							play={false}
							videoId={serie?.video_key ?? ""}
						/>
					</View>
				) : null}

				{/* Casting */}
				<View style={styles.section}>
					<StyledText style={styles.sectionTitle}>Casting</StyledText>
					<CarouselCasting
						cast={serie?.casting}
						testID="carousel-casting"
					/>

					{serie?.created_by && serie.created_by.length > 0 && (
						<View testID="serie-creators" style={{ marginTop: 16 }}>
							<StyledText style={styles.sectionTitle}>
								{serie.created_by.length > 1
									? "Créateurs"
									: "Créateur"}
							</StyledText>
							<CarouselCasting cast={serie.created_by} />
						</View>
					)}
				</View>

				<MovieComments target={reviewTarget} scrollY={scrollY} />
			</ScrollView>

			{/* Choix de la playlist (bouton + en haut à droite) */}
			<PlaylistPickerModal actions={playlistActions} />
		</Provider>
	);
}

// "3 saisons • 24 épisodes"
const formatSeasonsAndEpisodes = (serie?: SerieProps) => {
	if (!serie?.number_of_seasons) return "";
	const seasons = `${serie.number_of_seasons} saison${serie.number_of_seasons > 1 ? "s" : ""}`;
	if (!serie.number_of_episodes) return seasons;
	return `${seasons} • ${serie.number_of_episodes} épisodes`;
};

// "2011 – 2019", or "2024 – en cours" while the series is still being made
const formatAirYears = (serie?: SerieProps) => {
	if (!serie?.first_air_date) return "";
	const start = serie.first_air_date.slice(0, 4);
	if (serie.in_production) return `${start} – en cours`;
	const end = serie.last_air_date?.slice(0, 4);
	return end && end !== start ? `${start} – ${end}` : start;
};

type Person = {
	id: number;
	name: string;
	profile_path: string | null;
	character?: string | null;
};

export type SerieProps = {
	id: number;
	name: string;
	original_name: string;
	overview: string;
	backdrop_path: string;
	poster_path: string;
	first_air_date: string | null;
	last_air_date: string | null;
	in_production: boolean;
	status: string;
	number_of_seasons: number;
	number_of_episodes: number;
	episode_run_time: number[];
	genres: { id: number; name: string }[];
	vote_average: number;
	seasons: {
		id: number;
		name: string;
		season_number: number;
		episode_count: number;
		air_date: string | null;
		poster_path: string | null;
	}[];
	created_by: Person[];
	casting: Person[];
	age_restriction: string | null;
	video_key: string | null;
	providers:
		| {
				provider_id: number;
				provider_name: string;
				logo_path: string;
				display_priority: number;
		  }[]
		| null;
	providers_link: string | null;
};
