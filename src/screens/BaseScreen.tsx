import {
	ActivityIndicator,
	Image,
	Platform,
	Text,
	TouchableOpacity,
	View
} from "react-native";
import styles from "@/src/styles/BasePageStyle";
import StyledText from "@/src/components/common/StyledText";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { checkLogin } from "@/src/services/LandingService";
import { getOnboardingStatus } from "@/src/services/OnboardingService";
import { routeAfterLogin } from "@/src/utils/onboarding";
import useSessionStore from "@/src/zustand/sessionStore";
import useGoogleRegistrationStore from "@/src/zustand/googleRegistrationStore";
import useLauncherStore from "@/src/zustand/launcherStore";
import * as SecureStore from "expo-secure-store";
import Toast from "react-native-toast-message";
import * as AppleAuthentication from "expo-apple-authentication";
import {
	isGoogleSignInAvailable,
	signInWithGoogle
} from "@/src/services/GoogleAuthService";
import {
	isAppleSignInAvailable,
	signInWithApple
} from "@/src/services/AppleAuthService";
import {
	ExternalProvider,
	PROVIDER_LABELS
} from "@/src/services/ExternalAuthService";

export default function BaseScreen() {
	// Retrieve the signIn function from the session store
	// @ts-ignore
	const signIn = useSessionStore((state) => state.signIn);

	// Check if the user is already logged in
	const checkUserLogin = async () => {
		let verificationCodeToken: string | null;
		if (Platform.OS === "ios" || Platform.OS === "android") {
			verificationCodeToken = await SecureStore.getItemAsync(
				"verification_code_token"
			);
		} else {
			verificationCodeToken = await SecureStore.getItemAsync(
				"verification_code_token"
			);
		}

		if (verificationCodeToken !== null) {
			router.replace("/userVerification");
		}

		const result = await checkLogin();
		if (result !== null) {
			signIn(
				result.id ?? "",
				result.identifier ?? "",
				result.token ?? ""
			);
			// Onboarding interrompu (app fermée en cours de route) : on le reprend
			const onboardingCompleted = await getOnboardingStatus();
			router.replace(routeAfterLogin(onboardingCompleted));
			return;
		}
	};

	// Fournisseur dont la connexion est en cours (un seul à la fois)
	const [externalLoading, setExternalLoading] =
		useState<ExternalProvider | null>(null);
	const [appleAvailable, setAppleAvailable] = useState<boolean>(false);
	const setPendingRegistration = useGoogleRegistrationStore(
		(state) => state.setPending
	);

	// « Se connecter avec Apple » : uniquement sur iPhone
	useEffect(() => {
		isAppleSignInAvailable().then(setAppleAvailable);
	}, []);

	// Connexion ou inscription avec un compte Google ou Apple
	const handleExternalSignIn = async (provider: ExternalProvider) => {
		if (externalLoading) return;
		setExternalLoading(provider);
		try {
			const result =
				provider === "apple"
					? await signInWithApple()
					: await signInWithGoogle();

			switch (result.status) {
				case "logged_in":
					// Session déjà enregistrée par le service : même chemin que la connexion classique
					signIn(
						result.session.id,
						result.session.username,
						result.session.token
					);
					router.replace(routeAfterLogin(result.onboardingCompleted));
					return;

				case "registration_required":
					// Nouveau compte : on demande le pseudo et la date de naissance
					setPendingRegistration({
						provider,
						registrationToken: result.registrationToken,
						email: result.email,
						suggestedUsername: result.suggestedUsername
					});
					router.push("/googleRegistration");
					return;

				case "error":
					Toast.show({
						type: "error",
						text1: `Connexion avec ${PROVIDER_LABELS[provider]}`,
						text2: result.message
					});
					return;

				case "cancelled":
					// L'utilisateur a fermé la fenêtre Google / Apple : rien à afficher
					return;
			}
		} finally {
			setExternalLoading(null);
		}
	};

	// Prévient l’animation de lancement que le démarrage est terminé
	const setAppReady = useLauncherStore((state) => state.setAppReady);

	useEffect(() => {
		checkUserLogin().finally(setAppReady);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return (
		<View style={styles.container}>
			<View style={styles.Logo}>
				<Image
					style={{ width: 75, height: 75 }}
					resizeMode="contain"
					source={require("@/src/assets/images/watchbox-logo.png")}
				/>
				<StyledText style={{ fontSize: 40 }}>WatchBox</StyledText>
			</View>
			<View style={styles.btns}>
				<TouchableOpacity
					style={styles.button}
					onPress={() => router.push("/login")}>
					<Text style={styles.buttonText}>Déjà un compte ?</Text>
				</TouchableOpacity>
				<TouchableOpacity
					style={styles.button}
					onPress={() => router.push("/signup")}>
					<Text style={styles.buttonText}>Créez votre compte</Text>
				</TouchableOpacity>

				{(isGoogleSignInAvailable || appleAvailable) && (
					<View style={styles.separator}>
						<View style={styles.separatorLine} />
						<Text style={styles.separatorText}>ou</Text>
						<View style={styles.separatorLine} />
					</View>
				)}

				{/* Bouton officiel d'Apple (imposé par Apple), affiché uniquement sur iPhone */}
				{appleAvailable && (
					<View
						style={[
							styles.appleButton,
							externalLoading !== null &&
								styles.externalButtonDisabled
						]}
						pointerEvents={
							externalLoading !== null ? "none" : "auto"
						}>
						<AppleAuthentication.AppleAuthenticationButton
							buttonType={
								AppleAuthentication
									.AppleAuthenticationButtonType.CONTINUE
							}
							buttonStyle={
								AppleAuthentication
									.AppleAuthenticationButtonStyle.WHITE
							}
							cornerRadius={12}
							style={styles.appleButtonNative}
							onPress={() => handleExternalSignIn("apple")}
						/>
					</View>
				)}

				{isGoogleSignInAvailable && (
					<>
						<TouchableOpacity
							style={styles.googleButton}
							onPress={() => handleExternalSignIn("google")}
							disabled={externalLoading !== null}
							accessibilityRole="button"
							accessibilityLabel="Continuer avec Google">
							{externalLoading === "google" ? (
								<ActivityIndicator color="#757575" />
							) : (
								<>
									<Image
										style={styles.googleLogo}
										source={require("@/src/assets/images/google-g.png")}
										accessibilityIgnoresInvertColors
									/>
									<Text style={styles.googleButtonText}>
										Continuer avec Google
									</Text>
								</>
							)}
						</TouchableOpacity>
					</>
				)}
			</View>
		</View>
	);
}
