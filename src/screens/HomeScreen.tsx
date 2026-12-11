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
import { fetchPopular } from "@/src/services/HomePageService";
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
import Quizz from "../components/QuizzButton";
import { BackgroundLine } from "../assets/background/BackgroundLine";

type PopularWindow = "day" | "week";

const POPULAR_WINDOWS: { value: PopularWindow; label: string }[] = [
	{ value: "day", label: "Aujourd'hui" },
	{ value: "week", label: "Cette semaine" }
];

export default function HomeScreen() {
	const [popularWindow, setPopularWindow] = useState<PopularWindow>("day");
	const [homeMovies, setHomeMovies] = useState<{
		popularDay: RecommendedMovie[];
		popularWeek: RecommendedMovie[];
		recommended: RecommendedMovie[];
		because: BecauseYouLiked;
	}>({
		popularDay: [],
		popularWeek: [],
		recommended: [],
		because: { anchorTitle: null, movies: [] }
	});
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

	const fetchMovies = async () => {
		try {
			const [popularDay, popularWeek, recommended, because] =
				await Promise.all([
					fetchPopular("day"),
					fetchPopular("week"),
					fetchHomeRecommendations(),
					fetchBecauseYouLiked()
				]);

			if (!popularDay.success || !popularWeek.success) {
				setError(true);
				return;
			}

			setHomeMovies({
				popularDay: popularDay.data["results"],
				popularWeek: popularWeek.data["results"],
				recommended,
				because
			});
			setError(false);
		} catch (error) {
			console.error(error);
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	const movies = useMemo(
		() =>
			buildHomeSections(
				homeMovies.popularDay,
				homeMovies.popularWeek,
				homeMovies.recommended,
				homeMovies.because
			),
		[homeMovies]
	);

	useEffect(() => {
		testFirebaseAnalytics();
		setLoading(true);

		fetchMovies();
		if (refreshing) {
			setRefreshing(false);
		}
	}, [refreshing]);

	if (error) {
		return <ErrorMessage onRetry={() => setRefreshing(!refreshing)} />;
	}

	if (loading) {
		return (
			<View style={styles.loading} testID="loading">
				<ActivityIndicator size="large" color="#fff" />
			</View>
		);
	}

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
					<IconCalendar />
				</View>

				{movies.map((section) => (
					<View key={section.kind} style={styles.WatchList}>
						<View
							style={
								section.kind === "popular"
									? styles.TitleRow
									: styles.TitleWatchList
							}>
							<StyledText style={styles.MainTitleWatchList}>
								{section.title}
							</StyledText>
							{section.kind === "for-you" && (
								<StyledText style={styles.SubTitleWatchList}>
									{section.subtitle}
								</StyledText>
							)}
							{section.kind === "popular" && (
								<View style={styles.toggle}>
									{POPULAR_WINDOWS.map(({ value, label }) => (
										<TouchableOpacity
											key={value}
											accessibilityRole="button"
											accessibilityState={{
												selected:
													popularWindow === value
											}}
											style={[
												styles.toggleOption,
												popularWindow === value &&
													styles.toggleOptionActive
											]}
											onPress={() =>
												setPopularWindow(value)
											}>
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
							)}
						</View>
						{section.kind === "for-you" && (
							<CarouselBigPoster data={section.movies} />
						)}
						{section.kind === "because" && (
							<CarouselPoster data={section.movies} />
						)}
						{section.kind === "popular" &&
							(section.featured ? (
								<CarouselBigPoster
									data={section[popularWindow]}
								/>
							) : (
								<CarouselPoster data={section[popularWindow]} />
							))}
					</View>
				))}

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
