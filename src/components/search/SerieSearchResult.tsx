import { TouchableOpacity, View, Text } from "react-native";
import { router } from "expo-router";

import Series from "@/src/models/Serie";
import FallbackImage from "@/src/components/common/FallbackImage";
import styles from "@/src/styles/SearchStyle";

export default function SerieSearchResult({ serie }: { serie: Series }) {
	return (
		<View style={styles.viewResult}>
			<TouchableOpacity
				onPress={() =>
					router.push({
						pathname: "/(app)/(tabs)/serie/[id]",
						params: { id: serie.id }
					})
				}
				style={styles.resultatInfo}>
				<FallbackImage
					uri={
						serie.poster_path
							? `https://image.tmdb.org/t/p/w500${serie.poster_path}`
							: null
					}
					style={styles.image}
					fallbackStyle={{
						borderWidth: 1,
						borderColor: "#AC2821",
						borderRadius: 10,
						aspectRatio: 2 / 3
					}}
				/>
				<View style={styles.resultInfo}>
					<Text style={styles.resultTitle} numberOfLines={2}>
						{serie.name}
					</Text>
					<Text style={styles.resultDetails}>
						{serie.original_name || "Titre original inconnu"}
					</Text>
					<Text style={styles.resultDetails}>
						{serie.first_air_date
							? `Série • ${new Date(serie.first_air_date).getFullYear()}`
							: "Série"}
					</Text>
				</View>
			</TouchableOpacity>
		</View>
	);
}
