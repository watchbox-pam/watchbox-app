import { FlatList, View, Image, Pressable } from "react-native";
import { router } from "expo-router";
import StyledText from "@/src/components/StyledText";
import styles from "@/src/styles/CarouselBigPosterStyle";

type PosterItem = {
	id: number;
	poster_path?: string | null;
};

export default function CarouselBigPoster({
	data,
	mediaType = "movie"
}: {
	data: PosterItem[];
	mediaType?: "movie" | "tv";
}) {
	if (!data || data.length === 0) {
		return <View style={styles.container} />;
	}

	return (
		<View style={styles.container}>
			<FlatList
				data={data}
				horizontal
				showsHorizontalScrollIndicator={false}
				keyExtractor={(item) => item.id.toString()}
				renderItem={({ item }) => (
					<Pressable
						style={({ pressed }) => [
							styles.itemContainer,
							pressed && { opacity: 0.8 }
						]}
						onPress={() =>
							router.push({
								pathname:
									mediaType === "tv"
										? "/(app)/(tabs)/serie/[id]"
										: "/(app)/(tabs)/movie/[id]",
								params: { id: item.id.toString() }
							})
						}>
						<Image
							source={{
								uri: `https://image.tmdb.org/t/p/w500${item.poster_path}`
							}}
							style={styles.image}
							resizeMode="cover"
						/>
					</Pressable>
				)}
			/>
		</View>
	);
}
