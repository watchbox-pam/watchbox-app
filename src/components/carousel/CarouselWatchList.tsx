import { useCallback, useState } from "react";
import { FlatList, View, Image, Text } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Link } from "expo-router";
import { getMediaInPlaylist } from "../../services/PlaylistService";
import GradientDivider from "../common/TraitGradiant";
import styles from "@/src/styles/CarouselWatchListStyle";

// Component displaying a horizontal carousel of movies from a playlist
export default function CarouselWatchList({
	providers,
	showDivider = true,
	mediaType
}: {
	providers: any;
	showDivider?: boolean;
	// Only show movies or only series (the history holds both)
	mediaType?: "movie" | "tv";
}) {
	interface Movie {
		image?: string;
		media_type?: "movie" | "tv";
	}

	const [movies, setMovies] = useState<Movie[]>([]);

	useFocusEffect(
		useCallback(() => {
			const fetchMoviesForPlaylist = async () => {
				if (providers && providers.id) {
					try {
						const result = await getMediaInPlaylist(providers.id);
						if (result.success && Array.isArray(result.data)) {
							setMovies(result.data);
						} else {
							console.error(
								"Error fetching movies for playlist or invalid data format:",
								result.message
							);
							setMovies([]);
						}
					} catch (error) {
						console.error(
							"Error in fetchMoviesForPlaylist:",
							error
						);
						setMovies([]);
					}
				}
			};
			fetchMoviesForPlaylist();
		}, [providers?.id])
	);

	// Filter out movies without images, and the other media type if one is asked
	const filteredMovies = movies.filter(
		(movie) =>
			movie &&
			movie.image &&
			(!mediaType || (movie.media_type ?? "movie") === mediaType)
	);

	return (
		<View>
			<View style={styles.container}>
				{filteredMovies.length > 0 ? (
					<FlatList
						data={filteredMovies}
						horizontal
						showsHorizontalScrollIndicator={false}
						keyExtractor={(item, index) => index.toString()}
						renderItem={({ item }: { item: Movie }) => (
							<Link
								href={{
									pathname: "/watchList/[id]",
									params: mediaType
										? { id: providers.id, type: mediaType }
										: { id: providers.id }
								}}
								style={styles.imageContainer}>
								<Image
									source={
										item.image
											? {
													uri: `https://image.tmdb.org/t/p/w500${item.image}`
												}
											: require("../../assets/images/watchbox-logo.png")
									}
									style={styles.image}
									resizeMode="cover"
								/>
							</Link>
						)}
					/>
				) : (
					<View style={styles.emptyContainer}>
						<Text style={styles.emptyText}>Playlist vide</Text>
						{mediaType === "tv" &&
						providers?.title === "Historique" ? (
							<Text style={styles.emptySubText}>
								Marquez un épisode comme{" "}
								<Text style={styles.emptyHighlight}>vu</Text>{" "}
								pour retrouver la série ici !
							</Text>
						) : mediaType === "tv" ? (
							<Text style={styles.emptySubText}>
								Commencez par ajouter vos{" "}
								<Text style={styles.emptyHighlight}>
									séries préférées
								</Text>{" "}
								à cette collection !
							</Text>
						) : (
							<Text style={styles.emptySubText}>
								Commencez par ajouter vos{" "}
								<Text style={styles.emptyHighlight}>
									films préférés
								</Text>{" "}
								à cette collection !
							</Text>
						)}
					</View>
				)}
			</View>

			{showDivider && <GradientDivider />}
		</View>
	);
}
