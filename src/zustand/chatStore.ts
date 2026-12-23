import { create } from "zustand/react";
import {
	ChatMovie,
	ChatTurn,
	sendChatMessage
} from "@/src/services/ChatService";

export type ChatMessage = {
	id: string;
	role: "user" | "assistant";
	text: string;
	movies?: ChatMovie[];
	isError?: boolean;
};

type ChatStore = {
	/** Conversation de la session (non persistée) */
	messages: ChatMessage[];
	isSending: boolean;
	send: (text: string) => Promise<void>;
	reset: () => void;
};

let counter = 0;
const nextId = () => `${Date.now()}-${counter++}`;

const useChatStore = create<ChatStore>((set, get) => ({
	messages: [],
	isSending: false,

	send: async (text: string) => {
		const message = text.trim();
		if (!message || get().isSending) return;

		// Historique envoyé au back : les échanges réussis, sans le message en cours
		const history: ChatTurn[] = get()
			.messages.filter((m) => !m.isError)
			.map((m) => ({ role: m.role, content: m.text }));

		set((state) => ({
			messages: [
				...state.messages,
				{ id: nextId(), role: "user", text: message }
			],
			isSending: true
		}));

		const result = await sendChatMessage(message, history);

		set((state) => ({
			isSending: false,
			messages: [
				...state.messages,
				result.success
					? {
							id: nextId(),
							role: "assistant",
							text: result.reply,
							movies: result.movies
						}
					: {
							id: nextId(),
							role: "assistant",
							text: result.error,
							isError: true
						}
			]
		}));
	},

	reset: () => set({ messages: [], isSending: false })
}));

export default useChatStore;
