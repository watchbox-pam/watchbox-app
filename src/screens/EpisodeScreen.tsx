import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	Image,
	Pressable,
	RefreshControl,
	ScrollView,
	View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Provider } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/AnalyticsService";

import BackButton from "@/src/components/common/BackButton";
import StyledText from "@/src/components/common/StyledText";
import Tag from "@/src/components/common/Tag";
import CarouselCasting from "@/src/components/carousel/CarouselCasting";

import styles from "@/src/styles/MovieDetailStyle";
import serieStyles from "@/src/styles/SerieDetailStyle";
import { isAired } from "@/src/utils/episodes";
import ExpandableText from "@/src/components/common/ExpandableText";
import { fetchEpisodeDetails } from "@/src/services/SerieDetailService";
import useSessionStore from "../zustand/sessionStore";
import { ErrorMessage } from "../components/common/ErrorMessage";
import useWatchedEpisodes from "@/src/hooks/useWatchedEpisodes";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";
import MovieRating from "@/src/components/rating/MovieRating";
import MovieComments from "@/src/components/comments/MovieComments";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/original";

export default function EpisodeScreen() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const {
		id,
		number,
		episode: episodeNumber
	}: { id: string; number: string; episode: string } = useLocalSearchParams();

	const [episode, setEpisode] = useState<undefined | EpisodeProps>();
	const { isWatched, toggleEpisode } = useWatchedEpisodes(+id);
	const episodeWatched =
		!!episode && isWatched(episode.season_number, episode.episode_number);
	const reviewTarget = useMemo(
		() => ({
			kind: "tv" as const,
			id: Number(id),
			season: Number(number),
			episode: Number(episodeNumber)
		}),
		[id, number, episodeNumber]
	);
	// Scroll position, used by MovieComments to show / hide its input bar
	const scrollY = useRef(new Animated.Value(0)).current;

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
		startScreenTracking("EpisodeDetail");

		return () => {
			endScreenTracking();
		};
	}, []);

	const fetchData = async () => {
		try {
			setLoading(true);

			const response = await fetchEpisodeDetails(
				+id,
				+number,
				+episodeNumber
			);
			if (response.success && response.data) {
				setEpisode(response.data);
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
	}, [id, number, episodeNumber, currentUser, refreshing]);

	// Previous / next replace the current page so "back" still returns to the season
	const goToEpisode = (target: number) => {
		router.replace({
			pathname:
				"/(app)/(tabs)/serie/[id]/season/[number]/episode/[episode]",
			params: { id, number, episode: target.toString() }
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

	// CarouselCasting shows "character" under the name: use it for the job
	const crew = [
		...(episode?.directors ?? []).map((p) => ({
			...p,
			character: "Réalisation"
		})),
		...(episode?.writers ?? []).map((p) => ({
			...p,
			character: "Scénario"
		}))
	];

	return (
		<Provider>
			<ScrollView
				style={styles.container}
				contentContainerStyle={styles.contentContainer}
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
				<View style={styles.headers}>
					<BackButton />
				</View>

				<View style={styles.imageBannerContainer}>
					<LinearGradient
						colors={["#0A1E38", "transparent"]}
						style={styles.shadowBottom}
					/>
					{episode?.still_path ? (
						<Image
							testID="episode-still"
							source={{
								uri: TMDB_IMAGE_URL + episode.still_path
							}}
							style={styles.imageBanner}
						/>
					) : (
						<View
							style={[styles.imageBanner, serieStyles.noImage]}
						/>
					)}
				</View>

				{/* Previous episode, where we are, next episode: right above the title */}
				<View style={serieStyles.episodeNav} testID="episode-nav">
					<View style={serieStyles.episodeNavSide}>
						{episode?.previous_episode ? (
							<Pressable
								style={({ pressed }) => [
									serieStyles.episodeNavButton,
									pressed && { opacity: 0.8 }
								]}
								onPress={() =>
									goToEpisode(episode.previous_episode!)
								}>
								<Ionicons
									name="chevron-back"
									size={18}
									color="white"
								/>
								<StyledText style={serieStyles.episodeNavText}>
									{`Épisode ${episode.previous_episode}`}
								</StyledText>
							</Pressable>
						) : null}
					</View>

					<View
						style={serieStyles.episodeNavCenter}
						testID="episode-info">
						{episode?.serie_name ? (
							<StyledText
								style={[
									styles.text,
									serieStyles.episodeNavLabel
								]}
								numberOfLines={1}>
								{episode.serie_name}
							</StyledText>
						) : null}
						<StyledText
							style={[styles.text, serieStyles.episodeNavLabel]}
							numberOfLines={1}>
							{`${episode?.season_name ?? `Saison ${number}`} • Épisode ${episode?.episode_number}`}
						</StyledText>
					</View>

					<View
						style={[
							serieStyles.episodeNavSide,
							serieStyles.episodeNavSideEnd
						]}>
						{episode?.next_episode ? (
							<Pressable
								style={({ pressed }) => [
									serieStyles.episodeNavButton,
									pressed && { opacity: 0.8 }
								]}
								onPress={() =>
									goToEpisode(episode.next_episode!)
								}>
								<StyledText style={serieStyles.episodeNavText}>
									{`Épisode ${episode.next_episode}`}
								</StyledText>
								<Ionicons
									name="chevron-forward"
									size={18}
									color="white"
								/>
							</Pressable>
						) : null}
					</View>
				</View>

				<View style={serieStyles.episodeHeaderInfo}>
					<StyledText style={styles.title} numberOfLines={3}>
						{episode?.name}
					</StyledText>
					<StyledText style={styles.text}>
						{formatEpisodeInfo(episode)}
					</StyledText>
					{episode?.vote_count ? (
						<StyledText style={serieStyles.episodeRating}>
							{`★ ${episode.vote_average.toFixed(1)} / 10 (${episode.vote_count} votes)`}
						</StyledText>
					) : null}
					{episode?.age_restriction && (
						<Tag style={styles.tagAgeContainer}>
							<StyledText style={styles.textTag}>
								{`+${episode.age_restriction}`}
							</StyledText>
						</Tag>
					)}
					{episode &&
						!isAired(episode.air_date) &&
						!episodeWatched && (
							<View
								testID="episode-upcoming"
								style={[
									serieStyles.watchedButton,
									serieStyles.watchedButtonDisabled
								]}>
								<Ionicons
									name="time-outline"
									size={18}
									color="#4a6a8a"
								/>
								<StyledText
									style={[
										serieStyles.watchedButtonText,
										serieStyles.watchedButtonTextDisabled
									]}>
									Pas encore sorti
								</StyledText>
							</View>
						)}
					{episode &&
						(isAired(episode.air_date) || episodeWatched) && (
							<Pressable
								testID="episode-watched"
								style={[
									serieStyles.watchedButton,
									episodeWatched &&
										serieStyles.watchedButtonActive
								]}
								onPress={() =>
									toggleEpisode(
										episode.season_number,
										episode.episode_number
									)
								}>
								<Ionicons
									name={
										episodeWatched
											? "checkmark-circle"
											: "checkmark-circle-outline"
									}
									size={18}
									color="#fff"
								/>
								<StyledText
									style={serieStyles.watchedButtonText}>
									{episodeWatched ? "Vu" : "Marquer comme vu"}
								</StyledText>
							</Pressable>
						)}
				</View>

				<View style={{ marginBottom: 20 }}>
					<ExpandableText
						testID="episode-overview"
						style={styles.description}
						text={
							episode?.overview ||
							"Aucune description disponible pour cet épisode."
						}
					/>
				</View>

				{/* Like "Marquer comme vu", an episode can only be rated once aired */}
				{episode && isAired(episode.air_date) && (
					<MovieRating target={reviewTarget} />
				)}

				{crew.length > 0 && (
					<View
						style={serieStyles.crewContainer}
						testID="episode-crew">
						<StyledText style={styles.textCasting}>
							Réalisation et scénario
						</StyledText>
						<CarouselCasting cast={crew} />
					</View>
				)}

				{episode?.casting && episode.casting.length > 0 && (
					<View style={styles.castingContainer}>
						<StyledText style={styles.textCasting}>
							Casting
						</StyledText>
						<CarouselCasting
							cast={episode.casting}
							testID="carousel-casting"
						/>
					</View>
				)}

				{episode?.guest_stars && episode.guest_stars.length > 0 && (
					<View
						style={styles.castingContainer}
						testID="episode-guests">
						<StyledText style={styles.textCasting}>
							Invités de l&apos;épisode
						</StyledText>
						<CarouselCasting cast={episode.guest_stars} />
					</View>
				)}

				<MovieComments target={reviewTarget} scrollY={scrollY} />
			</ScrollView>
		</Provider>
	);
}

// "17/04/2011 • 62 min"
const formatEpisodeInfo = (episode?: EpisodeProps) => {
	if (!episode) return "";
	const parts = [];
	if (episode.air_date) {
		parts.push(new Date(episode.air_date).toLocaleDateString("fr-FR"));
	}
	if (episode.runtime) {
		parts.push(`${episode.runtime} min`);
	}
	return parts.join(" • ");
};

type Person = {
	id: number;
	name: string;
	profile_path: string | null;
	character?: string | null;
	job?: string;
};

export type EpisodeProps = {
	id: number;
	tv_id: number;
	season_number: number;
	episode_number: number;
	name: string;
	overview: string;
	still_path: string | null;
	air_date: string | null;
	runtime: number | null;
	vote_average: number;
	vote_count: number;
	serie_name: string | null;
	season_name: string | null;
	age_restriction: string | null;
	directors: Person[];
	writers: Person[];
	casting: Person[];
	guest_stars: Person[];
	video_key: string | null;
	previous_episode: number | null;
	next_episode: number | null;
};
