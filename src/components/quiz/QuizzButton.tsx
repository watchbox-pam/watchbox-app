import { TouchableOpacity, View, Text } from "react-native";
import { router } from "expo-router";
import styles from "@/src/styles/QuizzButtonStyle";
import { MaterialIcons } from "@expo/vector-icons";

export default function Quizz() {
	return (
		<View style={styles.container}>
			<TouchableOpacity
				style={styles.buttonquizz}
				onPress={() => router.push("/(app)/quiz" as any)}
				activeOpacity={0.8}
				accessibilityRole="button">
				<View style={styles.iconQuizzButton}>
					<MaterialIcons name="bar-chart" size={20} color="#fff" />
				</View>
				<View style={styles.textBlock}>
					<Text style={styles.buttonText}>Choisis ton Quiz !</Text>
				</View>
				<MaterialIcons name="chevron-right" size={24} color="#c0d4f0" />
			</TouchableOpacity>
		</View>
	);
}
