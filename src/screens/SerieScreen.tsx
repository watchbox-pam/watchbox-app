import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	FlatList,
	Image,
	Pressable,
	RefreshControl,
	ScrollView,
	View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import YoutubePlayer from "react-native-youtube-iframe";
import { Provider } from "react-native-paper";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/AnalyticsService";

import BackButton from "@/src/components/common/BackButton";
import Tag from "@/src/components/common/Tag";
import StyledText from "@/src/components/common/StyledText";
import TagList from "@/src/components/common/TagList";
import CarouselProviders from "@/src/components/carousel/CarouselProviders";
import CarouselCasting from "@/src/components/carousel/CarouselCasting";

import styles from "@/src/styles/MovieDetailStyle";
import serieStyles from "@/src/styles/SerieDetailStyle";
import ExpandableText from "@/src/components/common/ExpandableText";
import { fetchSerieDetails } from "@/src/services/SerieDetailService";
import useSessionStore from "../zustand/sessionStore";
import { ErrorMessage } from "../components/common/ErrorMessage";
import useWatchedEpisodes from "@/src/hooks/useWatchedEpisodes";
import { usePlaylistActions } from "@/src/hooks/usePlaylistActions";
import BtnRow from "../components/common/BtnRow";
import PlaylistPickerModal from "../components/playlist/PlaylistPickerModal";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";
import MovieRating from "@/src/components/rating/MovieRating";
import MovieComments from "@/src/components/comments/MovieComments";

const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/original";

export default function SerieScreen() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const { id }: { id: string } = useLocalSearchParams();

	const [serie, setSerie] = useState<undefined | SerieProps>();
	const { watched, countInSeason } = useWatchedEpisodes(+id);
	const playlistActions = usePlaylistActions(Number(id), "tv");
	const reviewTarget = useMemo(
		() => ({ kind: "tv" as const, id: Number(id) }),
		[id]
	);
	// Scroll position, used by MovieComments to show / hide its input bar
	const scrollY = useRef(new Animated.Value(0)).current;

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

				<View style={styles.imageBannerContainer}>
					<LinearGradient
						colors={["#0A1E38", "transparent"]}
						style={styles.shadowBottom}
					/>
					<Image
						testID="serie-banner"
						source={{ uri: TMDB_IMAGE_URL + serie?.backdrop_path }}
						style={styles.imageBanner}
					/>
				</View>

				<View style={styles.infoContainer}>
					<View style={styles.imagePosterContainer}>
						<Image
							testID="serie-poster"
							source={{
								uri: TMDB_IMAGE_URL + serie?.poster_path
							}}
							style={styles.imagePoster}
						/>
					</View>
					<View style={styles.infoDiv} testID="serie-info">
						<StyledText
							style={styles.title}
							numberOfLines={2}
							ellipsizeMode="tail"
							adjustsFontSizeToFit>
							{serie?.name}
						</StyledText>

						<StyledText style={styles.text}>
							{formatSeasonsAndEpisodes(serie)}
						</StyledText>
						<StyledText style={styles.text}>
							{formatAirYears(serie)}
						</StyledText>
						{watchedTotal > 0 && totalEpisodes > 0 && (
							<StyledText
								style={serieStyles.watchedProgress}
								testID="serie-watched">
								{`${watchedTotal} / ${totalEpisodes} épisodes vus`}
							</StyledText>
						)}

						{serie?.age_restriction && (
							<Tag style={styles.tagAgeContainer}>
								<StyledText style={styles.textTag}>
									{`+${serie.age_restriction}`}
								</StyledText>
							</Tag>
						)}

						<TagList
							testID="serie-tags"
							tags={
								serie?.genres
									? serie.genres.map((genre) => genre.name)
									: []
							}
						/>
					</View>
				</View>

				{!serie?.providers || serie.providers.length <= 0 ? null : (
					<View style={styles.providersContainer}>
						<StyledText>ou regarder ?</StyledText>
						<CarouselProviders
							providers={serie.providers}
							link={serie.providers_link}
							testID="carousel-providers"
						/>
					</View>
				)}

				<View style={{ marginBottom: 20 }}>
					<ExpandableText
						testID="serie-overview"
						style={styles.description}
						text={
							serie?.overview ||
							"Aucune description disponible pour cette série."
						}
					/>
				</View>

				{/* Like movies: add to the Watchlist, the Favoris or another playlist */}
				<BtnRow
					items={[
						{
							label: "Ajouter à",
							icon: "add",
							onPress: playlistActions.openModal
						},
						{
							label: "Partager",
							icon: "share-social",
							onPress: playlistActions.onShare
						}
					]}
				/>

				<MovieRating target={reviewTarget} />

				{serie?.seasons && serie.seasons.length > 0 && (
					<View
						style={serieStyles.seasonsContainer}
						testID="serie-seasons">
						<StyledText style={styles.textCasting}>
							Saisons
						</StyledText>
						<FlatList
							data={serie.seasons}
							horizontal
							showsHorizontalScrollIndicator={false}
							keyExtractor={(season) => season.id.toString()}
							renderItem={({ item: season }) => (
								<Pressable
									style={({ pressed }) => [
										serieStyles.seasonItem,
										pressed && { opacity: 0.8 }
									]}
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
											style={serieStyles.seasonPoster}
										/>
									) : (
										<View
											style={serieStyles.seasonPoster}
										/>
									)}
									<StyledText
										style={serieStyles.seasonName}
										numberOfLines={1}>
										{season.name}
									</StyledText>
									<StyledText
										style={serieStyles.seasonEpisodes}>
										{`${season.episode_count} épisode${season.episode_count > 1 ? "s" : ""}`}
									</StyledText>
									{countInSeason(season.season_number) >
										0 && (
										<StyledText
											style={serieStyles.seasonWatched}>
											{countInSeason(
												season.season_number
											) >= season.episode_count
												? "✓ Vue"
												: `${countInSeason(season.season_number)} / ${season.episode_count} vus`}
										</StyledText>
									)}
								</Pressable>
							)}
						/>
					</View>
				)}

				{serie?.video_key ? (
					<View style={styles.videoContainer} testID="serie-video">
						<StyledText style={styles.textCasting}>
							Bande annonce
						</StyledText>
						<YoutubePlayer
							height={275}
							play={false}
							videoId={serie.video_key}
						/>
					</View>
				) : null}

				<View style={styles.castingContainer}>
					<StyledText style={styles.textCasting}>Casting</StyledText>
					<CarouselCasting
						cast={serie?.casting}
						testID="carousel-casting"
					/>

					{serie?.created_by && serie.created_by.length > 0 && (
						<View testID="serie-creators">
							<StyledText style={styles.textCasting}>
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

			{/* Playlist picker (opened by "Ajouter à") */}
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
