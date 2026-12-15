import { Text, TextInput, TouchableOpacity, View } from "react-native";
import styles from "@/src/styles/LoginStyle";
import BackButton from "@/src/components/common/BackButton";
import Logo from "@/src/components/common/Logo";
import StyledText from "@/src/components/common/StyledText";
import { useState } from "react";
import { loginUser } from "@/src/services/LoginService";
import { router, Link } from "expo-router";
import useSessionStore from "@/src/zustand/sessionStore";
import Toast from "react-native-toast-message";
import { consumeFirstLoginImportPrompt } from "@/src/services/SignupService";
import { routeAfterLogin } from "@/src/utils/onboarding";

export default function LoginScreen() {
	const [identifier, setIdentifier] = useState<string>("");
	const [password, setPassword] = useState<string>("");

	// @ts-ignore
	const signIn = useSessionStore((state) => state.signIn);

	// Handle form submission and login logic
	const handleSubmit = async () => {
		const result = await loginUser({ identifier, password });
		if (result.success) {
			const showImportPrompt = await consumeFirstLoginImportPrompt(
				result.message.username
			);
			signIn(
				result.message.id,
				result.message.username,
				result.message.token
			);
			// Back avec onboarding : parcours plateformes → import → swipe si pas encore fait.
			// Back plus ancien (champ absent) : comportement d'avant, import à la première connexion.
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
				text1: "Erreur de login",
				text2: result.message
			});
		}
	};

	return (
		<View style={styles.container}>
			<View style={styles.topBar}>
				<BackButton />
				<Logo />
			</View>
			<View style={styles.formContainer}>
				<StyledText style={styles.title}>Connexion</StyledText>
				<TextInput
					style={styles.input}
					placeholder="Adresse mail ou Pseudo"
					placeholderTextColor="#fff"
					onChangeText={setIdentifier}
				/>
				<TextInput
					style={styles.input}
					placeholder="Mot de passe"
					placeholderTextColor="#fff"
					secureTextEntry
					onChangeText={setPassword}
				/>

				<View style={styles.forgotPasswordContainer}>
					<Link href="/forgotPassword" style={styles.linkRedirection}>
						Mot de passe oublié
					</Link>
				</View>

				<TouchableOpacity style={styles.button} onPress={handleSubmit}>
					<Text style={styles.buttonText}>Connexion</Text>
				</TouchableOpacity>

				<View style={styles.linkContainer}>
					<Text style={styles.linkText}>
						Pas encore de compte ? &nbsp;
						<Link href="/signup" style={styles.linkRedirection}>
							Inscrivez vous
						</Link>
					</Text>
				</View>
			</View>
		</View>
	);
}
