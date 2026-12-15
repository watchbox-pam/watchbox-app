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
import { Provider } from "react-native-paper";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/AnalyticsService";

import BackButton from "@/src/components/common/BackButton";
import StyledText from "@/src/components/common/StyledText";
import Tag from "@/src/components/common/Tag";
import TagList from "@/src/components/common/TagList";
import CarouselCasting from "@/src/components/carousel/CarouselCasting";

import styles from "@/src/styles/MovieDetailStyle";
import serieStyles from "@/src/styles/SerieDetailStyle";
import ExpandableText from "@/src/components/common/ExpandableText";
import { fetchSeasonDetails } from "@/src/services/SerieDetailService";
import { isAired } from "@/src/utils/episodes";
import useSessionStore from "../zustand/sessionStore";
import { ErrorMessage } from "../components/common/ErrorMessage";
import useWatchedEpisodes from "@/src/hooks/useWatchedEpisodes";
import { Ionicons } from "@expo/vector-icons";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";
import MovieRating from "@/src/components/rating/MovieRating";
import MovieComments from "@/src/components/comments/MovieComments";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/original";
const TMDB_STILL_URL = "https://image.tmdb.org/t/p/w300";

export default function SeasonScreen() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const { id, number }: { id: string; number: string } =
		useLocalSearchParams();

	const [season, setSeason] = useState<undefined | SeasonProps>();
	const {
		isWatched,
		toggleEpisode,
		setSeason: setSeasonWatched
	} = useWatchedEpisodes(+id);
	const reviewTarget = useMemo(
		() => ({ kind: "tv" as const, id: Number(id), season: Number(number) }),
		[id, number]
	);
	// Scroll position, used by MovieComments to show / hide its input bar
	const scrollY = useRef(new Animated.Value(0)).current;

	// Only aired episodes can be watched, unaired ones don't count in the progress
	const airedEpisodes = (season?.episodes ?? []).filter((e) =>
		isAired(e.air_date)
	);
	const watchedCount = airedEpisodes.filter((e) =>
		isWatched(+number, e.episode_number)
	).length;
	const seasonWatched =
		airedEpisodes.length > 0 && watchedCount === airedEpisodes.length;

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
		startScreenTracking("SeasonDetail");

		return () => {
			endScreenTracking();
		};
	}, []);

	const fetchData = async () => {
		try {
			setLoading(true);

			const response = await fetchSeasonDetails(+id, +number);
			if (response.success && response.data) {
				setSeason(response.data);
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
	}, [id, number, currentUser, refreshing]);

	// Previous / next replace the current page so "back" still returns to the series
	const goToSeason = (target: number) => {
		router.replace({
			pathname: "/(app)/(tabs)/serie/[id]/season/[number]",
			params: { id, number: target.toString() }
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

				<View style={[styles.infoContainer, serieStyles.seasonHeader]}>
					<View style={styles.imagePosterContainer}>
						{season?.poster_path ? (
							<Image
								testID="season-poster"
								source={{
									uri: TMDB_IMAGE_URL + season.poster_path
								}}
								style={styles.imagePoster}
							/>
						) : (
							<View
								style={[
									styles.imagePoster,
									serieStyles.noImage
								]}
							/>
						)}
					</View>
					<View style={styles.infoDiv} testID="season-info">
						{season?.serie_name ? (
							<StyledText style={styles.text}>
								{season.serie_name}
							</StyledText>
						) : null}
						<StyledText
							style={styles.title}
							numberOfLines={2}
							ellipsizeMode="tail"
							adjustsFontSizeToFit>
							{season?.name}
						</StyledText>
						<StyledText style={styles.text}>
							{formatSeasonInfo(season)}
						</StyledText>
						<StyledText style={styles.text}>
							{formatAirDates(season)}
						</StyledText>

						{season?.age_restriction && (
							<Tag style={styles.tagAgeContainer}>
								<StyledText style={styles.textTag}>
									{`+${season.age_restriction}`}
								</StyledText>
							</Tag>
						)}

						<TagList
							testID="season-tags"
							tags={
								season?.genres
									? season.genres.map((genre) => genre.name)
									: []
							}
						/>
					</View>
				</View>

				{season?.overview ? (
					<View style={{ marginBottom: 20 }}>
						<ExpandableText
							testID="season-overview"
							style={styles.description}
							text={season.overview}
						/>
					</View>
				) : null}

				{/* A season can only be rated once one of its episodes has aired */}
				{airedEpisodes.length > 0 && (
					<MovieRating target={reviewTarget} />
				)}

				{/* Previous / next season, above the episodes */}
				<View style={serieStyles.episodeNav} testID="season-nav">
					<View style={serieStyles.episodeNavSide}>
						{season?.previous_season ? (
							<Pressable
								style={({ pressed }) => [
									serieStyles.episodeNavButton,
									pressed && { opacity: 0.8 }
								]}
								onPress={() =>
									goToSeason(season.previous_season!)
								}>
								<Ionicons
									name="chevron-back"
									size={18}
									color="white"
								/>
								<StyledText style={serieStyles.episodeNavText}>
									{`Saison ${season.previous_season}`}
								</StyledText>
							</Pressable>
						) : null}
					</View>

					<View style={serieStyles.episodeNavCenter} />

					<View
						style={[
							serieStyles.episodeNavSide,
							serieStyles.episodeNavSideEnd
						]}>
						{season?.next_season ? (
							<Pressable
								style={({ pressed }) => [
									serieStyles.episodeNavButton,
									pressed && { opacity: 0.8 }
								]}
								onPress={() => goToSeason(season.next_season!)}>
								<StyledText style={serieStyles.episodeNavText}>
									{`Saison ${season.next_season}`}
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

				<View
					style={serieStyles.episodesContainer}
					testID="season-episodes">
					<StyledText style={styles.textCasting}>Épisodes</StyledText>
					{airedEpisodes.length > 0 && (
						<View style={serieStyles.sectionHeader}>
							<StyledText style={serieStyles.watchedProgress}>
								{`${watchedCount} / ${airedEpisodes.length} vu${watchedCount > 1 ? "s" : ""}`}
							</StyledText>
							<Pressable
								testID="season-watched"
								style={[
									serieStyles.watchedButton,
									seasonWatched &&
										serieStyles.watchedButtonActive
								]}
								onPress={() =>
									setSeasonWatched(+number, !seasonWatched)
								}>
								<Ionicons
									name={
										seasonWatched
											? "checkmark-done-circle"
											: "checkmark-done-circle-outline"
									}
									size={18}
									color="#fff"
								/>
								<StyledText
									style={serieStyles.watchedButtonText}>
									{seasonWatched
										? "Saison vue"
										: "Marquer la saison comme vue"}
								</StyledText>
							</Pressable>
						</View>
					)}
					{season?.episodes.map((episode) => (
						<Pressable
							key={episode.id}
							style={({ pressed }) => [
								serieStyles.episodeItem,
								pressed && { opacity: 0.8 }
							]}
							onPress={() =>
								router.push({
									pathname:
										"/(app)/(tabs)/serie/[id]/season/[number]/episode/[episode]",
									params: {
										id,
										number,
										episode:
											episode.episode_number.toString()
									}
								})
							}>
							<View style={serieStyles.episodeHeader}>
								{episode.still_path ? (
									<Image
										source={{
											uri:
												TMDB_STILL_URL +
												episode.still_path
										}}
										style={serieStyles.episodeStill}
									/>
								) : (
									<View style={serieStyles.episodeStill} />
								)}
								<View style={serieStyles.episodeInfo}>
									<StyledText
										style={serieStyles.episodeTitle}
										numberOfLines={2}>
										{`${episode.episode_number}. ${episode.name}`}
									</StyledText>
									<StyledText style={serieStyles.episodeMeta}>
										{formatEpisodeInfo(episode)}
									</StyledText>
								</View>
								{/* Not aired yet: nothing to check (one watched before can still be unchecked) */}
								{!isAired(episode.air_date) &&
								!isWatched(+number, episode.episode_number) ? (
									<View
										testID={`episode-upcoming-${episode.episode_number}`}
										style={serieStyles.episodeCheck}
										accessibilityLabel="Pas encore sorti">
										<Ionicons
											name="time-outline"
											size={28}
											color="#4a6a8a"
										/>
									</View>
								) : (
									<Pressable
										testID={`episode-check-${episode.episode_number}`}
										hitSlop={10}
										style={serieStyles.episodeCheck}
										onPress={() =>
											toggleEpisode(
												+number,
												episode.episode_number
											)
										}>
										<Ionicons
											name={
												isWatched(
													+number,
													episode.episode_number
												)
													? "checkmark-circle"
													: "checkmark-circle-outline"
											}
											size={28}
											color={
												isWatched(
													+number,
													episode.episode_number
												)
													? "#AC2821"
													: "#fff"
											}
										/>
									</Pressable>
								)}
							</View>
							{episode.overview ? (
								<StyledText
									style={serieStyles.episodeOverview}
									numberOfLines={3}>
									{episode.overview}
								</StyledText>
							) : null}
						</Pressable>
					))}
				</View>

				{season?.casting && season.casting.length > 0 && (
					<View style={styles.castingContainer}>
						<StyledText style={styles.textCasting}>
							Casting
						</StyledText>
						<CarouselCasting
							cast={season.casting}
							testID="carousel-casting"
						/>
					</View>
				)}

				<MovieComments target={reviewTarget} scrollY={scrollY} />
			</ScrollView>
		</Provider>
	);
}

// "10 épisodes • 9h 27min"
const formatSeasonInfo = (season?: SeasonProps) => {
	if (!season) return "";
	const count = season.episodes.length;
	const episodes = `${count} épisode${count > 1 ? "s" : ""}`;
	if (!season.total_runtime) return episodes;
	const hours = Math.floor(season.total_runtime / 60);
	const minutes = season.total_runtime % 60;
	const duration = hours > 0 ? `${hours}h ${minutes}min` : `${minutes}min`;
	return `${episodes} • ${duration}`;
};

// "17/04/2011 – 19/06/2011", or a single date when the season has one episode
const formatAirDates = (season?: SeasonProps) => {
	const first = season?.first_episode_date ?? season?.air_date;
	if (!first) return "";
	const toFr = (date: string) => new Date(date).toLocaleDateString("fr-FR");
	const last = season?.last_episode_date;
	return last && last !== first
		? `${toFr(first)} – ${toFr(last)}`
		: toFr(first);
};

// "17/04/2011 • 62 min"
const formatEpisodeInfo = (episode: Episode) => {
	const parts = [];
	if (episode.air_date) {
		parts.push(new Date(episode.air_date).toLocaleDateString("fr-FR"));
	}
	if (episode.runtime) {
		parts.push(`${episode.runtime} min`);
	}
	return parts.join(" • ");
};

type Episode = {
	id: number;
	episode_number: number;
	name: string;
	overview: string;
	still_path: string | null;
	air_date: string | null;
	runtime: number | null;
	vote_average: number;
};

export type SeasonProps = {
	id: number;
	tv_id: number;
	season_number: number;
	name: string;
	overview: string;
	poster_path: string | null;
	air_date: string | null;
	vote_average: number;
	serie_name: string | null;
	genres: { id: number; name: string }[];
	age_restriction: string | null;
	first_episode_date: string | null;
	last_episode_date: string | null;
	total_runtime: number;
	episodes: Episode[];
	casting: {
		id: number;
		name: string;
		profile_path: string | null;
		character?: string | null;
	}[];
	video_key: string | null;
	previous_season: number | null;
	next_season: number | null;
};
