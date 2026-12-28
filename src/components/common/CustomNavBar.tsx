import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { ComponentType } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeIcon from "@/src/components/icons/HomeIcon";
import SearchIcon from "@/src/components/icons/SearchIcon";
import RecommendationIcon from "@/src/components/icons/RecommendationIcon";
import SwipeIcon from "@/src/components/icons/SwipeIcon";
import ProfileIcon from "@/src/components/icons/ProfileIcon";
import ChatIcon from "@/src/components/icons/ChatIcon";
import { CHAT_ENABLED } from "@/src/utils/featureFlags";

type IconProps = { color: string; size: number };
type TabConfig = {
	name: string;
	label: string;
	Icon: ComponentType<IconProps>;
};

// Ordre de la maquette ; l'onglet Assistant (essai IA) n'apparaît que si EXPO_PUBLIC_CHAT_ENABLED="true"
const TABS: TabConfig[] = [
	{ name: "index", label: "Accueil", Icon: HomeIcon },
	{ name: "search", label: "Chercher", Icon: SearchIcon },
	{ name: "recommendation", label: "Pour toi", Icon: RecommendationIcon },
	{ name: "swipe", label: "Swipe", Icon: SwipeIcon },
	...(CHAT_ENABLED
		? [{ name: "chat", label: "Assistant", Icon: ChatIcon }]
		: []),
	{ name: "profile", label: "Profil", Icon: ProfileIcon }
];

const ACTIVE_COLOR = "#ff8a80";
const INACTIVE_COLOR = "#a8b8f8";

// Barre de navigation flottante (pilule arrondie, icône + libellé)
export default function CustomNavBar({
	state,
	descriptors,
	navigation
}: BottomTabBarProps) {
	const insets = useSafeAreaInsets();
	const activeKey = state.routes[state.index]?.key;

	return (
		<View
			style={[
				styles.wrapper,
				{ paddingBottom: Math.max(insets.bottom, 8) + 8 }
			]}>
			<View style={styles.bar}>
				{TABS.map(({ name, label, Icon }) => {
					const route = state.routes.find((r) => r.name === name);
					if (!route) return null;
					const { options } = descriptors[route.key];
					const isFocused = route.key === activeKey;
					const color = isFocused ? ACTIVE_COLOR : INACTIVE_COLOR;

					const onPress = () => {
						const event = navigation.emit({
							type: "tabPress",
							target: route.key,
							canPreventDefault: true
						});
						if (!isFocused && !event.defaultPrevented) {
							navigation.navigate(route.name);
						}
					};

					const onLongPress = () => {
						navigation.emit({
							type: "tabLongPress",
							target: route.key
						});
					};

					return (
						<Pressable
							key={route.key}
							onPress={onPress}
							onLongPress={onLongPress}
							accessibilityRole="button"
							accessibilityState={
								isFocused ? { selected: true } : {}
							}
							accessibilityLabel={
								options.tabBarAccessibilityLabel ?? label
							}
							style={styles.tab}>
							<Icon color={color} size={24} />
							<Text
								style={[
									styles.label,
									{ color },
									isFocused && styles.labelActive
								]}
								numberOfLines={1}>
								{label}
							</Text>
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		backgroundColor: "#0A1E38",
		paddingHorizontal: 16,
		paddingTop: 8
	},
	bar: {
		flexDirection: "row",
		alignItems: "center",
		height: 68,
		paddingHorizontal: 6,
		borderRadius: 34,
		backgroundColor: "#0F2E57",
		borderWidth: 1,
		borderColor: "#1f4a80",
		shadowColor: "#000000",
		shadowOpacity: 0.45,
		shadowRadius: 15,
		shadowOffset: { width: 0, height: 10 },
		elevation: 10
	},
	tab: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		height: "100%",
		gap: 4
	},
	label: {
		fontSize: 11
	},
	labelActive: {
		fontWeight: "600"
	}
});
