import { avatarSource } from "@/src/utils/userImage";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
	FlatList,
	Image,
	Pressable,
	RefreshControl,
	Text,
	TextInput,
	View
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Toast from "react-native-toast-message";
import { getUserRelations } from "@/src/services/ProfileService";
import { followUser } from "@/src/services/UserService";
import UserRelationSummary from "@/src/models/UserRelationSummary";
import styles from "../styles/FriendsScreenStyle";
import FollowButton from "@/src/components/profile/FollowButton";
import useSessionStore from "@/src/zustand/sessionStore";
import BackButton from "@/src/components/common/BackButton";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";

type Relations = {
	followers: UserRelationSummary[];
	following: UserRelationSummary[];
};

type RelationType = "followers" | "following";

const TITLES: Record<RelationType, string> = {
	followers: "Abonnés",
	following: "Abonnements"
};

const COLORS = {
	bg: "#0f1115",
	surface: "#1a1d24",
	border: "#262a33",
	text: "#ffffff",
	muted: "#8b909c",
	accent: "#1E90FF"
};

// Défini hors du composant pour garder une identité stable
const Separator = () => <View style={styles.separator} />;

export default function FriendsScreen() {
	const router = useRouter();
	const { id, type: typeParam } = useLocalSearchParams<{
		id: string;
		type?: string;
	}>();
	// Liste affichée : choisie depuis la stat cliquée sur le profil
	const type: RelationType =
		typeParam === "following" ? "following" : "followers";
	const currentUser = useSessionStore((state: any) => state.user);

	const [relations, setRelations] = useState<Relations>({
		followers: [],
		following: []
	});
	// id utilisateur -> est-ce que je le suis actuellement ?
	const [followed, setFollowed] = useState<Record<string, boolean>>({});
	// id utilisateur -> requête follow/unfollow en cours
	const [pending, setPending] = useState<Record<string, boolean>>({});

	const [search, setSearch] = useState("");
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const load = useCallback(async () => {
		if (!id) return;
		try {
			setError(null);
			const result = await getUserRelations(id);
			if (result.success) {
				const followers: UserRelationSummary[] =
					result.data.followers ?? [];
				const following: UserRelationSummary[] =
					result.data.following ?? [];
				setRelations({ followers, following });
				// Tous les "abonnements" sont suivis au départ
				setFollowed(
					Object.fromEntries(
						[...followers, ...following].map((u) => [
							String(u.id),
							!!u.is_followed
						])
					)
				);
			} else {
				setError(result.data);
			}
		} catch (e) {
			setError(
				"Impossible de charger la liste. Tire vers le bas pour réessayer."
			);
		}
	}, [id]);

	// Chargement initial
	useEffect(() => {
		setLoading(true);
		load().finally(() => setLoading(false));
	}, [load]);

	// Pull-to-refresh
	const onRefresh = useCallback(async () => {
		setRefreshing(true);
		await load();
		setRefreshing(false);
	}, [load]);

	// Suivre / ne plus suivre.
	// La ligne reste dans la liste : on peut re-suivre jusqu'au prochain refresh.
	const handleFollowPress = useCallback(
		async (userId: string) => {
			if (pending[userId]) return;

			const wasFollowed = !!followed[userId];

			// Mise à jour immédiate de l'UI
			setFollowed((prev) => ({ ...prev, [userId]: !wasFollowed }));
			setPending((prev) => ({ ...prev, [userId]: true }));

			try {
				const result = await followUser(userId);
				if (!result.success) throw new Error(result.message);
			} catch (e: any) {
				// En cas d'erreur, on revient à l'état précédent
				setFollowed((prev) => ({ ...prev, [userId]: wasFollowed }));
				Toast.show({
					type: "error",
					text1: wasFollowed
						? "Impossible de ne plus suivre"
						: "Impossible de suivre",
					text2: e?.message
				});
			} finally {
				setPending((prev) => ({ ...prev, [userId]: false }));
			}
		},
		[followed, pending]
	);

	const data = useMemo(() => {
		const q = search.trim().toLowerCase();
		const list = relations[type];
		return q
			? list.filter((u) => u.username.toLowerCase().includes(q))
			: list;
	}, [relations, type, search]);

	const openProfile = (userId: UserRelationSummary["id"]) => {
		if (userId === currentUser?.id) {
			router.push({
				pathname: "/profile"
			});
		} else {
			router.push({
				pathname: "/user/[id]",
				params: { id: String(userId) }
			});
		}
	};

	const renderItem = ({ item }: { item: UserRelationSummary }) => {
		const userId = String(item.id);

		return (
			<Pressable style={styles.row} onPress={() => openProfile(item.id)}>
				{item.profile_picture_path ? (
					<Image
						source={avatarSource(item.profile_picture_path)}
						style={styles.avatar}
					/>
				) : (
					<View style={[styles.avatar, styles.avatarFallback]}>
						<Text style={styles.avatarInitial}>
							{item.username.charAt(0).toUpperCase()}
						</Text>
					</View>
				)}
				<Text style={styles.name} numberOfLines={1}>
					{item.username}
				</Text>
				{currentUser?.id !== userId && (
					<FollowButton
						userId={userId}
						userFollowed={!!followed[userId]}
						followButtonPress={handleFollowPress}
						disabled={!!pending[userId]}
					/>
				)}
			</Pressable>
		);
	};

	const emptyText = search
		? `Aucun résultat pour « ${search} »`
		: type === "followers"
			? "Aucun abonné pour le moment"
			: "Aucun abonnement pour le moment";

	return (
		<View style={styles.container}>
			<BackButton />
			<View style={styles.header}>
				<Text style={styles.headerTitle} accessibilityRole="header">
					{TITLES[type]}
				</Text>
				{!loading && (
					<Text style={styles.headerCount}>
						{relations[type].length}
					</Text>
				)}
			</View>

			<TextInput
				style={styles.input}
				placeholder="Rechercher"
				placeholderTextColor={COLORS.text}
				value={search}
				onChangeText={setSearch}
				autoCapitalize="none"
				autoCorrect={false}
				clearButtonMode="while-editing"
			/>

			{loading ? (
				<WatchboxLoader size={40} style={styles.loader} />
			) : (
				<FlatList
					data={data}
					extraData={{ followed, pending }}
					keyExtractor={(item) => String(item.id)}
					renderItem={renderItem}
					ItemSeparatorComponent={Separator}
					keyboardShouldPersistTaps="handled"
					keyboardDismissMode="on-drag"
					contentContainerStyle={
						data.length === 0
							? styles.emptyContainer
							: styles.listContent
					}
					ListEmptyComponent={
						<Text style={styles.emptyText}>
							{error ?? emptyText}
						</Text>
					}
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							onRefresh={onRefresh}
							tintColor={COLORS.accent}
							colors={[COLORS.accent]}
						/>
					}
				/>
			)}
		</View>
	);
}
