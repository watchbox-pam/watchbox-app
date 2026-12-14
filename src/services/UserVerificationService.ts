import { ApiHelper } from "@/src/utils/axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export async function sendUserVerificationCode(code: string) {
	let token: string | null;

	if (Platform.OS === "ios" || Platform.OS === "android") {
		token = await SecureStore.getItemAsync("verification_code_token");
	} else {
		token = localStorage.getItem("verification_code_token");
	}

	try {
		const result = await ApiHelper.post("/users/verification", {
			code: code,
			token: token
		});
		if (result.success) {
			// Store all necessary credentials persistently
			if (Platform.OS === "ios" || Platform.OS === "android") {
				await SecureStore.deleteItemAsync("verification_code_token");

				await SecureStore.setItemAsync("id", result.data.user_id);
				await SecureStore.setItemAsync(
					"identifier",
					result.data.username
				);
				await SecureStore.setItemAsync(
					"token",
					JSON.stringify(result.data.token)
				);
			} else {
				localStorage.removeItem("verification_code_token");

				localStorage.setItem("id", result.data.user_id);
				localStorage.setItem("identifier", result.data.username);
				localStorage.setItem(
					"token",
					JSON.stringify(result.data.token)
				);
			}
			return {
				success: true,
				message: {
					id: result.data.user_id,
					token: result.data.token,
					username: result.data.username,
					// Absent si le backend ne gère pas encore l'onboarding
					onboardingCompleted:
						typeof result.data.onboarding_completed === "boolean"
							? result.data.onboarding_completed
							: undefined
				}
			};
		} else {
			return {
				success: false,
				message: result.data
			};
		}
	} catch (error: any) {
		console.error(error);
		return {
			success: false,
			message: error
		};
	}
}
