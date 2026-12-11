import { useEffect, useState, useCallback, useMemo } from "react";
import { testFirebaseAnalytics } from "@/src/services/firebase-test";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/analytics";
import CarouselPoster from "../components/CarouselPoster";
import CarouselBigPoster from "../components/CarouselBigPoster";
import {
	View,
	ScrollView,
	RefreshControl,
	Text,
	TouchableOpacity
} from "react-native";
import StyledText from "@/src/components/StyledText";
import styles from "@/src/styles/HomeStyle";
import {
	fetchPopular,
	fetchPopularSeries,
	fetchSeriesGenre
} from "@/src/services/HomePageService";
import {
	BecauseYouLiked,
	fetchBecauseYouLiked,
	fetchHomeRecommendations,
	RecommendedMovie
} from "@/src/services/RecommendationService";
import { buildHomeSections } from "@/src/utils/homeSections";
import { ActivityIndicator } from "react-native-paper";
import { ErrorMessage } from "../components/ErrorMessage";
import IconCalendar from "@/src/components/icons/IconCalendar";
import MediaTypeSwitch, { MediaType } from "../components/MediaTypeSwitch";
import Quizz from "../components/QuizzButton";
import { BackgroundLine } from "../assets/background/BackgroundLine";

type PopularWindow = "day" | "week";

const POPULAR_WINDOWS: { value: PopularWindow; label: string }[] = [
	{ value: "day", label: "Aujourd'hui" },
	{ value: "week", label: "Cette semaine" }
];

type HomeMovies = {
	popularDay: RecommendedMovie[];
	popularWeek: RecommendedMovie[];
	recommended: RecommendedMovie[];
	because: BecauseYouLiked;
};

type PosterItem = { id: number; poster_path?: string | null };

// No recommendations for series: popular series, then a few genres
type HomeSeries = {
	popularDay: PosterItem[];
	popularWeek: PosterItem[];
	genres: { title: string; series: PosterItem[] }[];
};

const SERIES_GENRES = [
	{ id: "10759", title: "Action" }, // Action & Adventure
	{ id: "35", title: "Comédie" },
	{ id: "18", title: "Drama" }
];

export default function HomeScreen() {
	const [mediaType, setMediaType] = useState<MediaType>("movie");
	const [popularWindow, setPopularWindow] = useState<PopularWindow>("day");
	// Both homes are kept once loaded, so switching back is instant
	const [homeMovies, setHomeMovies] = useState<HomeMovies | null>(null);
	const [homeSeries, setHomeSeries] = useState<HomeSeries | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);

	const [refreshing, setRefreshing] = useState(false);
	const onRefresh = useCallback(() => {
		setRefreshing(true);
	}, []);

	useEffect(() => {
		startScreenTracking("Home");

		return () => {
			endScreenTracking();
		};
	}, []);

	useEffect(() => {
		testFirebaseAnalytics();
	}, []);

	const fetchMovies = async () => {
		const [popularDay, popularWeek, recommended, because] =
			await Promise.all([
				fetchPopular("day"),
				fetchPopular("week"),
				fetchHomeRecommendations(),
				fetchBecauseYouLiked()
			]);

		if (!popularDay.success || !popularWeek.success) {
			return false;
		}

		setHomeMovies({
			popularDay: popularDay.data["results"],
			popularWeek: popularWeek.data["results"],
			recommended,
			because
		});
		return true;
	};

	const fetchSeries = async () => {
		const [popularDay, popularWeek, ...genres] = await Promise.all([
			fetchPopularSeries("day"),
			fetchPopularSeries("week"),
			...SERIES_GENRES.map((genre) => fetchSeriesGenre(genre.id))
		]);

		if ([popularDay, popularWeek, ...genres].some((r) => !r.success)) {
			return false;
		}

		setHomeSeries({
			popularDay: popularDay.data["results"],
			popularWeek: popularWeek.data["results"],
			genres: SERIES_GENRES.map((genre, index) => ({
				title: genre.title,
				series: genres[index].data["results"]
			}))
		});
		return true;
	};

	const fetchHome = async (type: MediaType) => {
		setLoading(true);
		try {
			const ok =
				type === "tv" ? await fetchSeries() : await fetchMovies();
			setError(!ok);
		} catch (error) {
			console.error(error);
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	// Pull to refresh reloads the home shown; switching loads the other one the first time
	useEffect(() => {
		const loaded = mediaType === "tv" ? homeSeries : homeMovies;
		if (refreshing || !loaded) {
			fetchHome(mediaType);
		}
		if (refreshing) {
			setRefreshing(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [refreshing, mediaType]);

	const movieSections = useMemo(
		() =>
			homeMovies
				? buildHomeSections(
						homeMovies.popularDay,
						homeMovies.popularWeek,
						homeMovies.recommended,
						homeMovies.because
					)
				: [],
		[homeMovies]
	);

	if (error) {
		return <ErrorMessage onRetry={() => setRefreshing(!refreshing)} />;
	}

	// Full screen loader only the first time: after that the switch stays visible
	if (loading && !homeMovies && !homeSeries) {
		return (
			<View style={styles.loading} testID="loading">
				<ActivityIndicator size="large" color="#fff" />
			</View>
		);
	}

	// Section title with the Aujourd'hui / Cette semaine toggle
	const renderPopularTitle = (title: string) => (
		<View style={styles.TitleRow}>
			<StyledText style={styles.MainTitleWatchList}>{title}</StyledText>
			<View style={styles.toggle}>
				{POPULAR_WINDOWS.map(({ value, label }) => (
					<TouchableOpacity
						key={value}
						accessibilityRole="button"
						accessibilityState={{
							selected: popularWindow === value
						}}
						style={[
							styles.toggleOption,
							popularWindow === value && styles.toggleOptionActive
						]}
						onPress={() => setPopularWindow(value)}>
						<Text
							style={[
								styles.toggleText,
								popularWindow === value &&
									styles.toggleTextActive
							]}>
							{label}
						</Text>
					</TouchableOpacity>
				))}
			</View>
		</View>
	);

	const renderMovies = () =>
		movieSections.map((section) => (
			<View key={section.kind} style={styles.WatchList}>
				{section.kind === "popular" ? (
					renderPopularTitle(section.title)
				) : (
					<View style={styles.TitleWatchList}>
						<StyledText style={styles.MainTitleWatchList}>
							{section.title}
						</StyledText>
						{section.kind === "for-you" && (
							<StyledText style={styles.SubTitleWatchList}>
								{section.subtitle}
							</StyledText>
						)}
					</View>
				)}
				{section.kind === "for-you" && (
					<CarouselBigPoster data={section.movies} />
				)}
				{section.kind === "because" && (
					<CarouselPoster data={section.movies} />
				)}
				{section.kind === "popular" &&
					(section.featured ? (
						<CarouselBigPoster data={section[popularWindow]} />
					) : (
						<CarouselPoster data={section[popularWindow]} />
					))}
			</View>
		));

	const renderSeries = () =>
		homeSeries && (
			<>
				<View style={styles.WatchList}>
					{renderPopularTitle("Populaires")}
					<CarouselBigPoster
						data={
							popularWindow === "day"
								? homeSeries.popularDay
								: homeSeries.popularWeek
						}
						mediaType="tv"
					/>
				</View>
				{homeSeries.genres.map(({ title, series }) => (
					<View key={title} style={styles.WatchList}>
						<View style={styles.TitleWatchList}>
							<StyledText style={styles.MainTitleWatchList}>
								{title}
							</StyledText>
						</View>
						<CarouselPoster data={series} mediaType="tv" />
					</View>
				))}
			</>
		);

	return (
		<View style={styles.wrapper}>
			<ScrollView
				style={styles.container}
				contentContainerStyle={styles.contentContainer}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
					/>
				}>
				<BackgroundLine />
				<BackgroundLine />

				<View style={styles.topBar}>
					<MediaTypeSwitch
						value={mediaType}
						onChange={setMediaType}
					/>
					<IconCalendar />
				</View>

				{loading ? (
					<View style={styles.sectionLoading} testID="loading">
						<ActivityIndicator size="large" color="#fff" />
					</View>
				) : mediaType === "tv" ? (
					renderSeries()
				) : (
					renderMovies()
				)}

				<Quizz />
				{/* <CadrePublicitaire
					title="🎬 Streaming Premium"
					description="Profitez de 30 jours gratuits sur toutes les plateformes"
					imageUrl="https://via.placeholder.com/150"
					link="https://example.com"
				/> */}
			</ScrollView>
		</View>
	);
}
