import {
	SafeAreaView,
	Text,
	TextInput,
	TouchableOpacity,
	View
} from "react-native";
import styles from "@/src/styles/UserVerificationStyle";
import { router } from "expo-router";
import { useState } from "react";
import { sendUserVerificationCode } from "@/src/services/UserVerificationService";
import BackButton from "@/src/components/common/BackButton";
import Toast from "react-native-toast-message";
import { consumeFirstLoginImportPrompt } from "@/src/services/SignupService";
import useSessionStore from "@/src/zustand/sessionStore";
import { routeAfterLogin } from "@/src/utils/onboarding";

export default function UserVerificationScreen() {
	const [code, setCode] = useState<string>("");

	const signIn = useSessionStore((state) => state.signIn);

	const sendCode = async () => {
		if (code.length !== 6) return;
		const result = await sendUserVerificationCode(code);
		if (result.success) {
			const showImportPrompt = await consumeFirstLoginImportPrompt(
				result.message.username
			);
			signIn(
				result.message.id,
				result.message.username,
				result.message.token
			);
			router.replace(
				routeAfterLogin(
					result.message.onboardingCompleted,
					showImportPrompt ? "/importMovies" : "/"
				)
			);
			return;
		} else {
			Toast.show({
				type: "error",
				text1: "Erreur",
				text2: "Code invalide. Veuillez réssayer"
			});
		}
	};

	return (
		<SafeAreaView style={styles.container}>
			<BackButton />

			<Text style={styles.title}>Vérification</Text>
			<Text style={styles.subtitle}>
				Entrez le code à 6 chiffres envoyé à votre adresse mail.
			</Text>

			<Text style={styles.inputLabel}>Code de vérification</Text>
			<View style={styles.inputWrapper}>
				<TextInput
					style={styles.input}
					placeholder="123456"
					placeholderTextColor="rgba(255,255,255,0.25)"
					keyboardType="number-pad"
					maxLength={6}
					onChangeText={setCode}
					value={code}
				/>
			</View>

			<TouchableOpacity style={styles.button} onPress={sendCode}>
				<Text style={styles.buttonText}>Vérifier mon compte →</Text>
			</TouchableOpacity>

			<Text style={styles.helperText}>
				Vous n'avez rien reçu ?{" "}
				<Text style={styles.helperLink}>Renvoyer</Text>
			</Text>
		</SafeAreaView>
	);
}
