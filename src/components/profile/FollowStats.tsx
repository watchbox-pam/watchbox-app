import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import styles from "@/src/styles/FollowStatsStyle";
import { formatCount } from "@/src/utils/formatCount";

type RelationType = "followers" | "following";

type FollowStatsProps = {
	followersCount: number;
	followingCount: number;
	// Ouvre la liste correspondant à la stat touchée
	onPress: (type: RelationType) => void;
};

// Compteurs abonnés / abonnements affichés à droite du pseudo
const FollowStats = ({
	followersCount,
	followingCount,
	onPress
}: FollowStatsProps) => (
	<View style={styles.container}>
		<TouchableOpacity
			style={styles.item}
			onPress={() => onPress("followers")}
			accessibilityRole="button"
			accessibilityLabel={`${followersCount} abonnés`}>
			<Text style={styles.num}>{formatCount(followersCount)}</Text>
			<Text style={styles.label}>Abonnés</Text>
		</TouchableOpacity>
		<TouchableOpacity
			style={styles.item}
			onPress={() => onPress("following")}
			accessibilityRole="button"
			accessibilityLabel={`${followingCount} abonnements`}>
			<Text style={styles.num}>{formatCount(followingCount)}</Text>
			<Text style={styles.label}>Abonnements</Text>
		</TouchableOpacity>
	</View>
);

export default FollowStats;
