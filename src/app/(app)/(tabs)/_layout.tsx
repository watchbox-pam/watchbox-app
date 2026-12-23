import { Redirect, Tabs } from "expo-router";
import { View } from "react-native";
import useSessionStore from "@/src/zustand/sessionStore";
import CustomTabBar from "@/src/components/common/CustomNavBar";
import { CHAT_ENABLED } from "@/src/utils/featureFlags";

export default function TabLayout() {
	const isLoggedIn = useSessionStore((state: any) => state.isLoggedIn);

	if (!isLoggedIn) {
		return <Redirect href="/base" />;
	}

	return (
		<View style={{ flex: 1 }}>
			<Tabs
				backBehavior={"fullHistory"}
				tabBar={(props) => <CustomTabBar {...props} />}
				safeAreaInsets={{ bottom: 0 }}
				screenOptions={{
					headerShown: false
				}}>
				<Tabs.Screen
					name="index"
					options={{
						headerShown: false,
						title: ""
					}}
				/>
				<Tabs.Screen
					name="search"
					options={{
						title: ""
					}}
				/>
				<Tabs.Screen
					name="recommendation"
					options={{
						title: ""
					}}
				/>
				<Tabs.Screen
					name="chat"
					options={{
						title: "",
						// Onglet visible seulement si le chat est activé
						href: CHAT_ENABLED ? undefined : null
					}}
				/>
				<Tabs.Screen
					name="swipe"
					options={{
						title: ""
					}}
				/>
				<Tabs.Screen
					name="profile"
					options={{
						title: ""
					}}
				/>
				{/* Routes cachées (href: null) */}
				<Tabs.Screen name="commentary" options={{ href: null }} />
				<Tabs.Screen name="notifs" options={{ href: null }} />
				<Tabs.Screen name="param" options={{ href: null }} />
				<Tabs.Screen name="movie/[id]" options={{ href: null }} />
				<Tabs.Screen name="serie/[id]" options={{ href: null }} />
				<Tabs.Screen
					name="serie/[id]/season/[number]"
					options={{ href: null }}
				/>
				<Tabs.Screen
					name="serie/[id]/season/[number]/episode/[episode]"
					options={{ href: null }}
				/>
				<Tabs.Screen name="person/[id]" options={{ href: null }} />
				<Tabs.Screen name="review/[id]" options={{ href: null }} />
			</Tabs>
		</View>
	);
}
