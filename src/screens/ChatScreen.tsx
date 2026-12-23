import { useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	Image,
	KeyboardAvoidingView,
	Platform,
	Text,
	TextInput,
	TouchableOpacity,
	useWindowDimensions,
	View
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import StyledText from "@/src/components/common/StyledText";
import styles from "@/src/styles/ChatStyle";
import useChatStore, { ChatMessage } from "@/src/zustand/chatStore";
import { ChatMovie } from "@/src/services/ChatService";

const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w185";

export const SUGGESTIONS = [
	"Un film pour rire ce soir",
	"Un film qui fait peur mais pas trop",
	"Comme Interstellar mais plus court",
	"Surprends-moi",
	"Un film de braquage",
	"Un truc qui fait pleurer"
];

function formatMeta(movie: ChatMovie): string {
	const parts: string[] = [];
	if (movie.release_year) parts.push(String(movie.release_year));
	if (movie.runtime) {
		const h = Math.floor(movie.runtime / 60);
		const m = movie.runtime % 60;
		parts.push(h ? `${h} h ${String(m).padStart(2, "0")}` : `${m} min`);
	}
	return parts.join(" · ");
}

function MovieCard({ movie }: { movie: ChatMovie }) {
	return (
		<TouchableOpacity
			style={styles.movieCard}
			activeOpacity={0.85}
			testID={`chat-movie-${movie.id}`}
			onPress={() =>
				router.push({
					pathname: "/(app)/(tabs)/movie/[id]",
					params: { id: movie.id }
				})
			}>
			{movie.poster_path ? (
				<Image
					source={{
						uri: `${TMDB_IMAGE_BASE_URL}${movie.poster_path}`
					}}
					style={styles.poster}
				/>
			) : (
				<View style={styles.poster} />
			)}
			<View style={styles.movieInfo}>
				<Text style={styles.movieTitle} numberOfLines={2}>
					{movie.title}
				</Text>
				{formatMeta(movie) ? (
					<Text style={styles.movieMeta}>{formatMeta(movie)}</Text>
				) : null}
				{movie.reasons.map((reason) => (
					<Text key={reason} style={styles.reason}>
						• {reason}
					</Text>
				))}
			</View>
		</TouchableOpacity>
	);
}

// Marges horizontales de la liste (2 × 16) : une bulle avec des films prend toute la largeur restante
const LIST_HORIZONTAL_PADDING = 32;

function Bubble({ message }: { message: ChatMessage }) {
	// Largeur en pixels : sur Android, les largeurs en % ou « stretch » dans une FlatList sont mal mesurées
	const { width } = useWindowDimensions();
	if (message.role === "user") {
		return (
			<View style={styles.userBubble}>
				<Text style={styles.bubbleText}>{message.text}</Text>
			</View>
		);
	}
	return (
		<View
			style={[
				styles.assistantBubble,
				message.movies?.length
					? [
							styles.wideBubble,
							{ width: width - LIST_HORIZONTAL_PADDING }
						]
					: null,
				message.isError ? styles.errorBubble : null
			]}>
			{message.text ? (
				<Text style={styles.bubbleText}>{message.text}</Text>
			) : null}
			{message.movies?.length ? (
				<View style={styles.movies}>
					{message.movies.map((movie) => (
						<MovieCard key={movie.id} movie={movie} />
					))}
				</View>
			) : null}
		</View>
	);
}

function Intro({ onPick }: { onPick: (text: string) => void }) {
	return (
		<View style={styles.intro}>
			<StyledText style={styles.introTitle}>
				Qu'est-ce qu'on regarde ?
			</StyledText>
			<Text style={styles.introText}>
				Décris l'envie du moment : une ambiance, un acteur, une époque,
				un film que tu as aimé… Je te propose des films de notre
				catalogue, choisis selon tes goûts.
			</Text>
			<View style={styles.suggestions}>
				{SUGGESTIONS.map((suggestion) => (
					<TouchableOpacity
						key={suggestion}
						style={styles.suggestion}
						onPress={() => onPick(suggestion)}>
						<Text style={styles.suggestionText}>{suggestion}</Text>
					</TouchableOpacity>
				))}
			</View>
		</View>
	);
}

export default function ChatScreen() {
	const messages = useChatStore((state) => state.messages);
	const isSending = useChatStore((state) => state.isSending);
	const send = useChatStore((state) => state.send);
	const reset = useChatStore((state) => state.reset);
	const [text, setText] = useState("");
	const listRef = useRef<FlatList<ChatMessage>>(null);

	useEffect(() => {
		// Fait défiler jusqu'au dernier message (nouveau message ou indicateur de recherche)
		const timer = setTimeout(
			() => listRef.current?.scrollToEnd({ animated: true }),
			50
		);
		return () => clearTimeout(timer);
	}, [messages.length, isSending]);

	const submit = (value: string) => {
		if (!value.trim() || isSending) return;
		setText("");
		send(value);
	};

	const canSend = text.trim().length > 0 && !isSending;

	return (
		<KeyboardAvoidingView
			style={styles.wrapper}
			behavior={Platform.OS === "ios" ? "padding" : undefined}>
			<View style={styles.header}>
				<View>
					<StyledText style={styles.headerTitle}>
						Assistant WatchBox
					</StyledText>
					<Text style={styles.headerSubtitle}>
						Version d'essai · réponses basées sur notre catalogue
					</Text>
				</View>
				{messages.length > 0 ? (
					<TouchableOpacity
						style={styles.resetButton}
						onPress={reset}
						accessibilityLabel="Nouvelle conversation"
						testID="chat-reset">
						<Ionicons name="refresh" size={24} color="#a8b8f8" />
					</TouchableOpacity>
				) : null}
			</View>

			<FlatList
				ref={listRef}
				style={styles.list}
				contentContainerStyle={styles.listContent}
				data={messages}
				keyExtractor={(item) => item.id}
				renderItem={({ item }) => <Bubble message={item} />}
				ListEmptyComponent={<Intro onPick={submit} />}
				ListFooterComponent={
					isSending ? (
						<View
							style={styles.assistantBubble}
							testID="chat-typing">
							<View style={styles.typing}>
								<ActivityIndicator
									color="#a8b8f8"
									size="small"
								/>
								<Text style={styles.typingText}>
									Je cherche des films pour toi…
								</Text>
							</View>
						</View>
					) : null
				}
				keyboardShouldPersistTaps="handled"
			/>

			<View style={styles.inputBar}>
				<TextInput
					style={styles.input}
					value={text}
					onChangeText={setText}
					placeholder="Ex. un film des années 90 qui fait rire"
					placeholderTextColor="#6F82AD"
					multiline
					maxLength={500}
					testID="chat-input"
				/>
				<TouchableOpacity
					style={[
						styles.sendButton,
						!canSend ? styles.sendButtonDisabled : null
					]}
					disabled={!canSend}
					onPress={() => submit(text)}
					accessibilityLabel="Envoyer"
					testID="chat-send">
					<Ionicons name="send" size={20} color="#FFFFFF" />
				</TouchableOpacity>
			</View>
		</KeyboardAvoidingView>
	);
}
