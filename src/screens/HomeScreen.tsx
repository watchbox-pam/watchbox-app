import { useEffect, useState, useCallback, useMemo } from "react";
import { testFirebaseAnalytics } from "@/src/services/firebase-test";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/AnalyticsService";
import CarouselPoster from "../components/carousel/CarouselPoster";
import CarouselBigPoster from "../components/carousel/CarouselBigPoster";
import {
	Image,
	View,
	ScrollView,
	RefreshControl,
	Text,
	TouchableOpacity
} from "react-native";
import StyledText from "@/src/components/common/StyledText";
import styles from "@/src/styles/HomeStyle";
import {
	fetchPopular,
	fetchPopularSeries
} from "@/src/services/HomePageService";
import {
	BecauseYouLiked,
	fetchBecauseYouLiked,
	fetchHomeRecommendations,
	fetchHomeThemes,
	HomeTheme,
	RecommendedMovie
} from "@/src/services/RecommendationService";
import { buildHomeSections, buildSeriesThemes } from "@/src/utils/homeSections";
import { ErrorMessage } from "../components/common/ErrorMessage";
import MediaTypeSwitch, {
	MediaType
} from "../components/common/MediaTypeSwitch";
import Quizz from "../components/quiz/QuizzButton";
import ChatButton from "../components/chat/ChatButton";
import { router } from "expo-router";
import { BackgroundLine } from "../assets/background/BackgroundLine";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";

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
	themes: HomeTheme[];
};

type PosterItem = { id: number; poster_path?: string | null };

// Séries : les populaires, puis les carrousels thématiques (acteur, genres, nouvelles séries)
type HomeSeries = {
	popularDay: PosterItem[];
	popularWeek: PosterItem[];
	themes: HomeTheme[];
};

export default function HomeScreen() {
	const insets = useSafeAreaInsets();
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
		const [popularDay, popularWeek, recommended, because, themes] =
			await Promise.all([
				fetchPopular("day"),
				fetchPopular("week"),
				fetchHomeRecommendations(),
				fetchBecauseYouLiked(),
				fetchHomeThemes()
			]);

		if (!popularDay.success || !popularWeek.success) {
			return false;
		}

		setHomeMovies({
			popularDay: popularDay.data["results"],
			popularWeek: popularWeek.data["results"],
			recommended,
			because,
			themes
		});
		return true;
	};

	const fetchSeries = async () => {
		const [popularDay, popularWeek, themes] = await Promise.all([
			fetchPopularSeries("day"),
			fetchPopularSeries("week"),
			fetchHomeThemes(15, "tv")
		]);

		if (!popularDay.success || !popularWeek.success) {
			return false;
		}

		setHomeSeries({
			popularDay: popularDay.data["results"],
			popularWeek: popularWeek.data["results"],
			themes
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
						homeMovies.because,
						homeMovies.themes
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
				<WatchboxLoader />
			</View>
		);
	}

	// « Parce que vous avez aimé Interstellar » : le titre du film ressort en rouge clair
	const renderSectionTitle = (title: string) => {
		const marker = ["aimé ", "Réalisé par ", "Avec "].find(
			(m) => title.startsWith(m) || (m === "aimé " && title.includes(m))
		);
		if (!marker) return title;
		const at = title.indexOf(marker);
		return (
			<>
				{title.slice(0, at + marker.length)}
				<Text style={styles.titleHighlight}>
					{title.slice(at + marker.length)}
				</Text>
			</>
		);
	};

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
			<View
				key={section.kind === "theme" ? section.key : section.kind}
				style={styles.WatchList}>
				{section.kind === "popular" ? (
					renderPopularTitle(section.title)
				) : (
					<View style={styles.TitleWatchList}>
						<StyledText style={styles.MainTitleWatchList}>
							{renderSectionTitle(section.title)}
						</StyledText>
						{(section.kind === "for-you" ||
							(section.kind === "theme" && section.subtitle)) && (
							<StyledText style={styles.SubTitleWatchList}>
								{section.subtitle}
							</StyledText>
						)}
					</View>
				)}
				{section.kind === "for-you" && (
					<CarouselBigPoster data={section.movies} />
				)}
				{(section.kind === "because" || section.kind === "theme") && (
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
		);

	const renderSeriesThemes = () =>
		homeSeries &&
		buildSeriesThemes(
			[...homeSeries.popularDay, ...homeSeries.popularWeek],
			homeSeries.themes
		).map((theme) => (
			<View key={theme.kind + theme.title} style={styles.WatchList}>
				<View style={styles.TitleWatchList}>
					<StyledText style={styles.MainTitleWatchList}>
						{renderSectionTitle(theme.title)}
					</StyledText>
					{theme.subtitle && (
						<StyledText style={styles.SubTitleWatchList}>
							{theme.subtitle}
						</StyledText>
					)}
				</View>
				<CarouselPoster data={theme.movies} mediaType="tv" />
			</View>
		));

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

				<View
					style={[
						styles.header,
						{ paddingTop: Math.max(insets.top - 12, 8) }
					]}>
					<View style={styles.brand}>
						<Image
							source={require("@/src/assets/images/watchbox-logo.png")}
							style={styles.brandLogo}
							resizeMode="contain"
							accessibilityIgnoresInvertColors
						/>
						<StyledText style={styles.logo}>WatchBox</StyledText>
					</View>
					<View style={styles.headerActions}>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={() =>
								router.push("/(app)/(tabs)/calendar" as any)
							}
							accessibilityRole="button"
							accessibilityLabel="Calendrier des sorties">
							<Ionicons
								name="calendar-outline"
								size={20}
								color="#FFFFFF"
							/>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={() => router.push("/notifs" as any)}
							accessibilityRole="button"
							accessibilityLabel="Notifications">
							<Ionicons
								name="notifications-outline"
								size={20}
								color="#FFFFFF"
							/>
						</TouchableOpacity>
					</View>
				</View>

				<View style={styles.switchRow}>
					<MediaTypeSwitch
						value={mediaType}
						onChange={setMediaType}
					/>
				</View>

				<ChatButton />

				{loading ? (
					<View style={styles.sectionLoading} testID="loading">
						<WatchboxLoader size={48} />
					</View>
				) : mediaType === "tv" ? (
					<>
						{renderSeries()}
						{renderSeriesThemes()}
					</>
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
