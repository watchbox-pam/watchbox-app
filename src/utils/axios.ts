import * as SecureStore from "expo-secure-store";
import axios, { AxiosInstance, AxiosRequestConfig, isAxiosError } from "axios";
import { Platform } from "react-native";
import { router } from "expo-router";

const baseURL = process.env.EXPO_PUBLIC_BASE_API_URL;

export abstract class ApiHelper {
	private static config: AxiosRequestConfig = {
		headers: {
			"Content-Type": "application/json"
		},
		baseURL: baseURL
	};

	private static instance: AxiosInstance = axios.create(ApiHelper.config);

	private static initializeInterceptors() {
		// 401 gérés par l'écran appelant (pas de redirection automatique vers /base)
		const allowedEndpoints = ["/login", "/signup", "/base", "/auth/google"];
		this.instance.interceptors.response.use(
			(response) => response,
			async (error: any) => {
				if (error.response?.status === 401) {
					if (Platform.OS === "ios" || Platform.OS === "android") {
						await SecureStore.deleteItemAsync("token");
					} else {
						localStorage.removeItem("token");
					}

					const requestUrl = error.config.url || "";
					const isAllowedEndpoint = allowedEndpoints.some(
						(endpoint) => requestUrl.includes(endpoint)
					);

					if (!isAllowedEndpoint) {
						router.replace("/base");
					}
				}

				return Promise.reject(error);
			}
		);
	}

	public static async get(url: string, options?: AxiosRequestConfig) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}
			const response = await this.instance.get(url, {
				...options,
				...{
					headers: {
						Authorization: `Bearer ${userToken}`
					}
				}
			});
			return {
				success: true,
				data: response.data
			};
		} catch (error: any) {
			return {
				success: false,
				data: error.message
			};
		}
	}

	static async post(url: string, data: any, options?: AxiosRequestConfig) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}
			const jsonData: string = JSON.stringify(data);
			const response = await ApiHelper.instance.post(url, jsonData, {
				...options,
				...{
					headers: {
						Authorization: `Bearer ${userToken}`
					}
				}
			});
			return {
				success: true,
				data: response.data
			};
		} catch (error: any) {
			return {
				success: false,
				// Pas de réponse (serveur injoignable) : error.response est undefined
				data: error.response?.data?.detail ?? error.message,
				status: error.response?.status as number | undefined
			};
		}
	}

	public static async uploadFile(
		url: string,
		formData: FormData,
		options?: AxiosRequestConfig,
		method: "post" | "put" = "post"
	) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}

			const response = await this.instance.request({
				url,
				method,
				data: formData,
				...options,
				headers: {
					...(options?.headers ?? {}),
					Authorization: `Bearer ${userToken}`
				}
			});

			return {
				success: true,
				data: response.data
			};
		} catch (error) {
			const message = isAxiosError<{ detail?: string }>(error)
				? (error.response?.data?.detail ?? error.message)
				: error instanceof Error
					? error.message
					: "Unknown error";

			return {
				success: false,
				data: message
			};
		}
	}

	public static async put(
		url: string,
		data: any,
		options?: AxiosRequestConfig
	) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}
			const jsonData: string = JSON.stringify(data);
			const response = await this.instance.put(url, jsonData, {
				...options,
				...{
					headers: {
						Authorization: `Bearer ${userToken}`
					}
				}
			});
			return {
				success: true,
				data: response.data
			};
		} catch (error: any) {
			return {
				success: false,
				data: error.message
			};
		}
	}

	public static async patch(
		url: string,
		data: any,
		options?: AxiosRequestConfig
	) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}
			const jsonData: string = JSON.stringify(data);
			const response = await this.instance.patch(url, jsonData, {
				...options,
				...{
					headers: {
						Authorization: `Bearer ${userToken}`
					}
				}
			});
			return {
				success: true,
				data: response.data
			};
		} catch (error: any) {
			return {
				success: false,
				data: error.response?.data?.detail ?? error.message
			};
		}
	}

	public static async delete(url: string, options?: AxiosRequestConfig) {
		try {
			let userToken: string | null;
			if (Platform.OS === "ios" || Platform.OS === "android") {
				userToken = await SecureStore.getItemAsync("token");
			} else {
				userToken = localStorage.getItem("token");
			}
			const response = await this.instance.delete(url, {
				...options,
				...{
					headers: {
						Authorization: `Bearer ${userToken}`
					}
				}
			});
			return {
				success: true,
				data: response.data
			};
		} catch (error: any) {
			return {
				success: false,
				data: error.message
			};
		}
	}
}

ApiHelper["initializeInterceptors"]();
