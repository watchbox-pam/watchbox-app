import { Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import styles from "@/src/styles/QuizzButtonStyle";
import { CHAT_ENABLED } from "@/src/utils/featureFlags";

/** Accès au chat depuis l'accueil (affiché seulement si le chat est activé). */
export default function ChatButton() {
	if (!CHAT_ENABLED) return null;
	return (
		<View style={styles.container}>
			<TouchableOpacity
				style={styles.buttonquizz}
				onPress={() => router.push("/(app)/(tabs)/chat" as any)}
				activeOpacity={0.8}
				accessibilityRole="button"
				testID="home-chat-button">
				<View style={styles.iconQuizzButton}>
					<MaterialIcons
						name="chat-bubble-outline"
						size={20}
						color="#fff"
					/>
				</View>
				<View style={styles.textBlock}>
					<Text style={styles.buttonText}>Assistant WatchBox</Text>
					<Text style={styles.subText}>
						Dis-moi ce que tu as envie de voir
					</Text>
				</View>
				<MaterialIcons name="chevron-right" size={24} color="#c0d4f0" />
			</TouchableOpacity>
		</View>
	);
}
