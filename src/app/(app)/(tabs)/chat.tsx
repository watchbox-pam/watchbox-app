import { Redirect } from "expo-router";
import ChatScreen from "@/src/screens/ChatScreen";
import { CHAT_ENABLED } from "@/src/utils/featureFlags";

export default function ChatRoute() {
	if (!CHAT_ENABLED) {
		return <Redirect href="/(app)/(tabs)" />;
	}
	return <ChatScreen />;
}
