import * as AppleAuthentication from "expo-apple-authentication";
import * as SecureStore from "expo-secure-store";
import { ApiHelper } from "@/src/utils/axios";
import {
	completeAppleRegistration,
	isAppleSignInAvailable,
	signInWithApple
} from "./AppleAuthService";

jest.mock("react-native", () => ({ Platform: { OS: "ios" } }));
jest.mock(
	"expo-apple-authentication",
	() => ({
		isAvailableAsync: jest.fn(async () => true),
		signInAsync: jest.fn(),
		AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 }
	}),
	{ virtual: true }
);
jest.mock("expo-crypto", () => ({
	randomUUID: jest.fn(() => "uuid"),
	digestStringAsync: jest.fn(async () => "nonce-hache"),
	CryptoDigestAlgorithm: { SHA256: "SHA-256" }
}));
jest.mock("expo-secure-store", () => ({ setItemAsync: jest.fn() }));
jest.mock("@/src/utils/axios", () => ({ ApiHelper: { post: jest.fn() } }));

const mockedSignIn = AppleAuthentication.signInAsync as jest.Mock;
const mockedAvailable = AppleAuthentication.isAvailableAsync as jest.Mock;
const mockedPost = ApiHelper.post as jest.Mock;

describe("AppleAuthService", () => {
	beforeEach(() => {
		jest.clearAllMocks();
		mockedAvailable.mockResolvedValue(true);
	});

	it("envoie le jeton, le nonce brut et le prénom, puis enregistre la session", async () => {
		mockedSignIn.mockResolvedValue({
			identityToken: "apple-token",
			authorizationCode: "code-apple",
			fullName: { givenName: "Arnaud" }
		});
		mockedPost.mockResolvedValue({
			success: true,
			data: {
				status: "logged_in",
				user_id: "u1",
				username: "Arno",
				token: "jwt"
			}
		});

		const result = await signInWithApple();

		// Apple reçoit le nonce haché, le backend le nonce brut
		expect(mockedSignIn).toHaveBeenCalledWith(
			expect.objectContaining({ nonce: "nonce-hache" })
		);
		expect(mockedPost).toHaveBeenCalledWith("/users/auth/apple", {
			identity_token: "apple-token",
			nonce: "uuiduuid",
			given_name: "Arnaud",
			authorization_code: "code-apple"
		});
		expect(result).toEqual({
			status: "logged_in",
			session: { id: "u1", username: "Arno", token: "jwt" }
		});
		expect(SecureStore.setItemAsync).toHaveBeenCalledWith("id", "u1");
	});

	it("demande de finir l'inscription pour un nouveau compte", async () => {
		mockedSignIn.mockResolvedValue({
			identityToken: "apple-token",
			fullName: null
		});
		mockedPost.mockResolvedValue({
			success: true,
			data: {
				status: "registration_required",
				registration_token: "reg",
				email: "abc@privaterelay.appleid.com",
				suggested_username: "abc"
			}
		});

		expect(await signInWithApple()).toEqual({
			status: "registration_required",
			registrationToken: "reg",
			email: "abc@privaterelay.appleid.com",
			suggestedUsername: "abc"
		});
		expect(mockedPost.mock.calls[0][1].given_name).toBeNull();
		expect(mockedPost.mock.calls[0][1].authorization_code).toBeNull();
	});

	it("ne fait rien si l'utilisateur ferme la fenêtre Apple", async () => {
		mockedSignIn.mockRejectedValue({ code: "ERR_REQUEST_CANCELED" });

		expect(await signInWithApple()).toEqual({ status: "cancelled" });
		expect(mockedPost).not.toHaveBeenCalled();
	});

	it("renvoie le message du backend en cas d'erreur", async () => {
		mockedSignIn.mockResolvedValue({ identityToken: "apple-token" });
		mockedPost.mockResolvedValue({
			success: false,
			data: "Connexion Apple invalide, veuillez réessayer"
		});

		expect(await signInWithApple()).toEqual({
			status: "error",
			message: "Connexion Apple invalide, veuillez réessayer"
		});
	});

	it("n'est pas disponible si l'appareil ne le permet pas", async () => {
		mockedAvailable.mockResolvedValue(false);

		expect(await isAppleSignInAvailable()).toBe(false);
		expect((await signInWithApple()).status).toBe("error");
		expect(mockedSignIn).not.toHaveBeenCalled();
	});

	it("termine l'inscription sur la route Apple et signale un jeton expiré", async () => {
		mockedPost.mockResolvedValue({
			success: false,
			status: 401,
			data: "L'inscription a expiré, veuillez recommencer"
		});

		const result = await completeAppleRegistration({
			registrationToken: "reg",
			username: "Arno",
			birthdate: new Date(1995, 4, 20),
			country: "FR"
		});

		expect(mockedPost).toHaveBeenCalledWith("/users/auth/apple/register", {
			registration_token: "reg",
			username: "Arno",
			birthdate: "1995-05-20",
			country: "FR"
		});
		expect(result.status).toBe("registration_expired");
	});
});
