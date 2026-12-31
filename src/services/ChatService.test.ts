import { ApiHelper } from "@/src/utils/axios";
import { sendChatMessage } from "./ChatService";

jest.mock("@/src/utils/axios", () => ({
	ApiHelper: { post: jest.fn() }
}));

const mockedPost = ApiHelper.post as jest.Mock;

describe("ChatService", () => {
	beforeEach(() => jest.clearAllMocks());

	it("envoie le message et les 6 derniers échanges, et garde les films valides", async () => {
		mockedPost.mockResolvedValue({
			success: true,
			data: {
				reply: "Voici 2 films",
				movies: [
					{
						id: 1,
						title: "The Game",
						poster_path: "/a.jpg",
						release_year: 1997,
						runtime: 129,
						reasons: ["De David Fincher", 3]
					},
					{ id: "2", title: "Id texte" },
					{ id: 3, title: "Cube" }
				]
			}
		});
		const history = Array.from({ length: 8 }, (_, i) => ({
			role: "user" as const,
			content: `message ${i}`
		}));

		const result = await sendChatMessage("un film qui fait peur", history);

		expect(mockedPost).toHaveBeenCalledWith(
			"/chat/recommendations",
			{ message: "un film qui fait peur", history: history.slice(-6) },
			{ timeout: 45000 }
		);
		expect(result).toEqual({
			success: true,
			reply: "Voici 2 films",
			movies: [
				{
					id: 1,
					title: "The Game",
					poster_path: "/a.jpg",
					release_year: 1997,
					runtime: 129,
					reasons: ["De David Fincher"],
					media_type: "movie",
					seasons: null
				},
				{
					id: 3,
					title: "Cube",
					poster_path: null,
					release_year: null,
					runtime: null,
					reasons: [],
					media_type: "movie",
					seasons: null
				}
			]
		});
	});

	it("affiche le message du serveur quand le quota est atteint", async () => {
		mockedPost.mockResolvedValue({
			success: false,
			status: 429,
			data: "Reviens demain !"
		});
		expect(await sendChatMessage("salut")).toEqual({
			success: false,
			error: "Reviens demain !"
		});
	});

	it("signale un assistant indisponible", async () => {
		mockedPost.mockResolvedValue({
			success: false,
			status: 503,
			data: "x"
		});
		const result = await sendChatMessage("salut");
		expect(result.success).toBe(false);
		expect(!result.success && result.error).toMatch(/indisponible/);
	});

	it("signale une erreur réseau", async () => {
		mockedPost.mockResolvedValue({ success: false, data: "Network Error" });
		const result = await sendChatMessage("salut");
		expect(!result.success && result.error).toMatch(/connexion/);
	});
});
