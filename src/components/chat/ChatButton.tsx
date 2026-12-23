import { Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import styles from "@/src/styles/QuizzButtonStyle";
import { CHAT_ENABLED } from "@/src/utils/featureFlags";

/** Accès au chat depuis l'accueil (affiché seulement si le chat est activé). */
export default function ChatButton() {
	if (!CHAT_ENABLED) return null;
	return (
		<View style={[styles.container, { paddingTop: 0 }]}>
			<TouchableOpacity
				style={[styles.buttonquizz, { backgroundColor: "#0F2E57" }]}
				onPress={() => router.push("/(app)/(tabs)/chat" as any)}
				activeOpacity={0.8}
				testID="home-chat-button">
				<View style={styles.iconQuizzButton}>
					<MaterialIcons name="chat" size={24} color="#fff" />
				</View>
				<Text style={styles.buttonText}>Demande à l'assistant</Text>
				<MaterialIcons name="chevron-right" size={28} color="#fff" />
			</TouchableOpacity>
		</View>
	);
}
