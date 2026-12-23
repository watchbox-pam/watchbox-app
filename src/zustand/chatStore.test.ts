import useChatStore from "./chatStore";
import { sendChatMessage } from "@/src/services/ChatService";

jest.mock("@/src/services/ChatService", () => ({
	sendChatMessage: jest.fn()
}));

const mockedSend = sendChatMessage as jest.Mock;

describe("chatStore", () => {
	beforeEach(() => {
		jest.clearAllMocks();
		useChatStore.getState().reset();
	});

	it("ajoute la question puis la réponse avec les films", async () => {
		mockedSend.mockResolvedValue({
			success: true,
			reply: "Voici 1 film",
			movies: [
				{
					id: 1,
					title: "Cube",
					poster_path: null,
					release_year: 1997,
					runtime: 90,
					reasons: []
				}
			]
		});

		await useChatStore.getState().send("  un film qui fait peur  ");

		const { messages, isSending } = useChatStore.getState();
		expect(isSending).toBe(false);
		expect(messages.map((m) => [m.role, m.text])).toEqual([
			["user", "un film qui fait peur"],
			["assistant", "Voici 1 film"]
		]);
		expect(messages[1].movies).toHaveLength(1);
		expect(mockedSend).toHaveBeenCalledWith("un film qui fait peur", []);
	});

	it("envoie l'historique sans les messages d'erreur", async () => {
		mockedSend
			.mockResolvedValueOnce({
				success: true,
				reply: "Voici",
				movies: []
			})
			.mockResolvedValueOnce({ success: false, error: "Indisponible" })
			.mockResolvedValueOnce({ success: true, reply: "Ok", movies: [] });

		await useChatStore.getState().send("un film drôle");
		await useChatStore.getState().send("plutôt récent");
		await useChatStore.getState().send("avec Brad Pitt");

		expect(mockedSend).toHaveBeenLastCalledWith("avec Brad Pitt", [
			{ role: "user", content: "un film drôle" },
			{ role: "assistant", content: "Voici" },
			{ role: "user", content: "plutôt récent" }
		]);
		expect(
			useChatStore.getState().messages.filter((m) => m.isError)
		).toHaveLength(1);
	});

	it("ignore les messages vides", async () => {
		await useChatStore.getState().send("   ");
		expect(mockedSend).not.toHaveBeenCalled();
		expect(useChatStore.getState().messages).toEqual([]);
	});

	it("reset vide la conversation", async () => {
		mockedSend.mockResolvedValue({
			success: true,
			reply: "Voici",
			movies: []
		});
		await useChatStore.getState().send("un film");
		useChatStore.getState().reset();
		expect(useChatStore.getState().messages).toEqual([]);
	});
});
