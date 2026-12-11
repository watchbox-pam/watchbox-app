import { useEffect, useState, useCallback } from "react";
import { testFirebaseAnalytics } from "@/src/services/firebase-test";
import {
	startScreenTracking,
	endScreenTracking
} from "@/src/services/analytics";
import CarouselPoster from "../components/CarouselPoster";
import CarouselBigPoster from "../components/CarouselBigPoster";
import CarouselEmotions from "../components/CarouselEmotions";
//import LogoButton from "../components/Logo";
import CadrePublicitaire from "../components/CadrePublicitaire";
import { View, ScrollView, RefreshControl } from "react-native";
import StyledText from "@/src/components/StyledText";
import styles from "@/src/styles/HomeStyle";
import {
	fetchGenre,
	fetchPopular,
	fetchPopularSeries,
	fetchSeriesGenre
} from "@/src/services/HomePageService";
import { ActivityIndicator } from "react-native-paper";
import { ErrorMessage } from "../components/ErrorMessage";
//import IconProfile from "@/src/components/IconProfile";
import Header from "../components/Header";
import MediaTypeSwitch, { MediaType } from "../components/MediaTypeSwitch";
import Quizz from "../components/QuizzButton";
import { BackgroundLine } from "../assets/background/BackgroundLine";

// A row of the home screen
type HomeSection = {
	title: string;
	subtitle?: string;
	items: any[];
	// "big": large posters, "emotions": the emotions carousel, "poster": a row of posters
	kind: "big" | "emotions" | "poster";
};

type ApiResult = { success: boolean; data: any };

// Movies home: same sections and titles as the series home, plus the emotions
const fetchMovieSections = async (): Promise<HomeSection[] | null> => {
	const [popularDay, popularWeek, action, comedy, drama] = await Promise.all([
		fetchPopular("day"),
		fetchPopular("week"),
		fetchGenre("28"),
		fetchGenre("35"),
		fetchGenre("18")
	]);
	if (!allSucceeded(popularDay, popularWeek, action, comedy, drama)) {
		return null;
	}

	return [
		{
			title: "Populaires cette semaine",
			subtitle: "Découvre les films sortis récemment",
			items: popularWeek.data["results"],
			kind: "big"
		},
		{
			title: "Populaires aujourd'hui",
			subtitle: "Films populaires et tendance",
			items: popularDay.data["results"],
			kind: "poster"
		},
		{
			title: "Émotions",
			subtitle:
				"Envie de ressentir une émotion particulière pendant ton prochain film ?",
			items: [],
			kind: "emotions"
		},
		{ title: "Action", items: action.data["results"], kind: "poster" },
		{ title: "Comédie", items: comedy.data["results"], kind: "poster" },
		{ title: "Drama", items: drama.data["results"], kind: "poster" }
	];
};

// Series home: the emotions are left out, the recommendations only suggest movies
const fetchSeriesSections = async (): Promise<HomeSection[] | null> => {
	const [popularDay, popularWeek, action, comedy, drama] = await Promise.all([
		fetchPopularSeries("day"),
		fetchPopularSeries("week"),
		fetchSeriesGenre("10759"), // Action & Adventure
		fetchSeriesGenre("35"),
		fetchSeriesGenre("18")
	]);
	if (!allSucceeded(popularDay, popularWeek, action, comedy, drama)) {
		return null;
	}

	return [
		{
			title: "Populaires cette semaine",
			subtitle: "Découvre les séries du moment",
			items: popularWeek.data["results"],
			kind: "big"
		},
		{
			title: "Populaires aujourd'hui",
			subtitle: "Séries populaires et tendance",
			items: popularDay.data["results"],
			kind: "poster"
		},
		{ title: "Action", items: action.data["results"], kind: "poster" },
		{ title: "Comédie", items: comedy.data["results"], kind: "poster" },
		{ title: "Drama", items: drama.data["results"], kind: "poster" }
	];
};

const allSucceeded = (...results: ApiResult[]) =>
	results.every((result) => result.success);

export default function HomeScreen() {
	const [mediaType, setMediaType] = useState<MediaType>("movie");
	// Both homes are kept once loaded, so switching back is instant
	const [sections, setSections] = useState<
		Partial<Record<MediaType, HomeSection[]>>
	>({});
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

	const fetchSections = async (type: MediaType) => {
		setLoading(true);
		try {
			const list =
				type === "tv"
					? await fetchSeriesSections()
					: await fetchMovieSections();
			if (!list) {
				setError(true);
				return;
			}
			setSections((current) => ({ ...current, [type]: list }));
			setError(false);
		} catch (error) {
			console.error(error);
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		testFirebaseAnalytics();
	}, []);

	// Pull to refresh reloads the home shown; switching loads the other one the first time
	useEffect(() => {
		if (refreshing || !sections[mediaType]) {
			fetchSections(mediaType);
		}
		if (refreshing) {
			setRefreshing(false);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [refreshing, mediaType]);

	const currentSections = sections[mediaType] ?? [];

	if (error) {
		return <ErrorMessage onRetry={() => setRefreshing(!refreshing)} />;
	}

	// Full screen loader only the first time: after that the switch stays visible
	if (loading && Object.keys(sections).length === 0) {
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

				<Header
					left={
						<MediaTypeSwitch
							value={mediaType}
							onChange={setMediaType}
						/>
					}
				/>

				{loading && (
					<View style={styles.sectionLoading} testID="loading">
						<ActivityIndicator size="large" color="#fff" />
					</View>
				)}

				{!loading &&
					currentSections.map(
						({ title, subtitle, items, kind }, index) => (
							<View key={`${mediaType}-${title}`}>
								<View style={styles.WatchList}>
									<View style={styles.TitleWatchList}>
										<StyledText
											style={styles.MainTitleWatchList}>
											{title}
										</StyledText>
										{subtitle && (
											<StyledText
												style={
													styles.SubTitleWatchList
												}>
												{subtitle}
											</StyledText>
										)}
									</View>
									{kind === "big" ? (
										<CarouselBigPoster
											data={items}
											mediaType={mediaType}
										/>
									) : kind === "emotions" ? (
										<CarouselEmotions />
									) : (
										<CarouselPoster
											data={items}
											mediaType={mediaType}
										/>
									)}
								</View>
								{(index + 1) % 5 === 0 && <Quizz />}
								{/* {(index + 1) % 3 === 0 && (
                                <CadrePublicitaire
                                    title="🎬 Streaming Premium"
                                    description="Profitez de 30 jours gratuits sur toutes les plateformes"
                                    imageUrl="https://via.placeholder.com/150"
                                    link="https://example.com"
                                />
                            )} */}
							</View>
						)
					)}
			</ScrollView>
		</View>
	);
}
