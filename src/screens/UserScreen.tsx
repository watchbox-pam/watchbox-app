import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
	ScrollView,
	View,
	Text,
	Image,
	RefreshControl,
	TouchableOpacity
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import styles from "../styles/UserScreenStyle";
import CarouselWatchList from "../components/carousel/CarouselWatchList";
import { playlistSections } from "../utils/playlistSections";
import { formatCount } from "../utils/formatCount";
import { ErrorMessage } from "../components/common/ErrorMessage";
import { getUserProfile, getUserRelations } from "../services/ProfileService";
import {
	getMovieRuntime,
	getUserPlaylists
} from "@/src/services/PlaylistService";

import Playlist from "../models/Playlist";
import { useLocalSearchParams, useRouter } from "expo-router";
import { followUser } from "@/src/services/UserService";
import Toast from "react-native-toast-message";
import BtnRow from "@/src/components/common/BtnRow";
import FollowButton from "@/src/components/profile/FollowButton";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";

// Adapté depuis l'ancien composant Stats
function formatRuntime(totalMinutes: number): string {
	if (!totalMinutes) return "0min";
	const h = Math.floor(totalMinutes / 60);
	const months = Math.floor(h / 720);
	const days = Math.floor((h % 720) / 24);
	const hours = h % 24;
	const mins = totalMinutes % 60;
	const parts: string[] = [];
	if (months > 0) parts.push(`${months}m`);
	if (days > 0) parts.push(`${days}j`);
	if (hours > 0) parts.push(`${hours}h`);
	if (mins > 0) parts.push(`${mins}min`);
	return parts.join(" ") || "0min";
}

interface UserProfile {
	username: string;
	[key: string]: any;
}

export default function UserScreen() {
	const [totalMovies, setTotalMovies] = useState(0);
	const [totalShows, setTotalShows] = useState(0);
	const [totalShowsRuntime, setTotalShowsRuntime] = useState(0);
	const [totalRuntime, setTotalRuntime] = useState(0);
	const [profileData, setProfileData] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [userPlaylists, setUserPlaylists] = useState<Playlist[]>([]);
	const [refreshing, setRefreshing] = useState(false);
	const [userFollowed, setUserFollowed] = useState(false);
	const [followButtonDisabled, setFollowButtonDisabled] = useState(false);
	const [followersCount, setFollowersCount] = useState(0);
	const [followingCount, setFollowingCount] = useState(0);
	const router = useRouter();

	const { id }: { id: string } = useLocalSearchParams();

	useEffect(() => {
		setLoading(true);
		if (id && typeof id === "string") fetchData(id);
		else {
			setError(true);
			setLoading(false);
		}
		if (refreshing) setRefreshing(false);
	}, [id, refreshing]);

	const fetchStats = useCallback(() => {
		const userId = id;
		if (!userId) return;
		getUserPlaylists(userId).then((res) => {
			if (!res.success || !Array.isArray(res.data)) return;
			const hist = res.data.find(
				(p: Playlist) => p.title === "Historique"
			);
			if (!hist) return;
			getMovieRuntime(hist.id).then((r) => {
				if (r.success && r.data) {
					setTotalMovies(r.data.movie_count);
					setTotalShows(r.data.show_count ?? 0);
					setTotalShowsRuntime(r.data.show_runtime ?? 0);
					setTotalRuntime(r.data.total_runtime);
				}
			});
		});
	}, [id]);

	useFocusEffect(fetchStats);

	// Compteurs abonnés / abonnements, rafraîchis à chaque retour sur l'écran
	const fetchRelationsCount = useCallback(() => {
		const userId = id;
		if (!userId) return;
		getUserRelations(userId).then((res) => {
			if (!res.success) return;
			setFollowersCount(res.data?.followers?.length ?? 0);
			setFollowingCount(res.data?.following?.length ?? 0);
		});
	}, [id]);

	useFocusEffect(fetchRelationsCount);

	const openRelations = (type: "followers" | "following") => {
		const userId = id;
		if (!userId) return;
		router.push({
			pathname: "/user/[id]/friends",
			params: { id: String(userId), type }
		});
	};

	const fetchData = async (userId: string) => {
		try {
			const [profileRes, playlistRes] = await Promise.allSettled([
				getUserProfile(userId),
				getUserPlaylists(userId)
			]);
			if (profileRes.status === "fulfilled" && profileRes.value.success) {
				setProfileData(profileRes.value.data);
				setUserFollowed(profileRes.value.data.is_followed);
			}
			if (playlistRes.status === "fulfilled" && playlistRes.value.success)
				setUserPlaylists(playlistRes.value.data ?? []);
			else setUserPlaylists([]);
		} catch {
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	const handleFollowUser = async () => {
		try {
			setFollowButtonDisabled(true);
			const result = await followUser(id);
			if (result.success) {
				// Mon abonnement change le nombre d'abonnés de ce profil
				setFollowersCount((c) =>
					Math.max(0, c + (userFollowed ? -1 : 1))
				);
				setUserFollowed(!userFollowed);
			} else {
				Toast.show({
					type: "error",
					text1: "Erreur lors du follow",
					text2: result.message
				});
			}
		} catch {
			Toast.show({
				type: "error",
				text1: "Erreur lors du follow"
			});
		} finally {
			setFollowButtonDisabled(false);
			setLoading(false);
		}
	};

	const historyPlaylist = userPlaylists.find((p) => p.title === "Historique");
	const otherPlaylists = userPlaylists.filter(
		(p) => p.title !== "Historique"
	);

	if (error) return <ErrorMessage />;
	if (loading)
		return (
			<View style={styles.loading}>
				<WatchboxLoader />
			</View>
		);

	return (
		<>
			<ScrollView
				style={styles.container}
				contentContainerStyle={styles.contentContainer}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={() => setRefreshing(true)}
						tintColor="#1E90FF"
					/>
				}>
				{/* Banner */}
				<View style={styles.bannerContainer}>
					<Image
						source={require("../assets/images/banniere default.png")}
						style={styles.bannerImage}
					/>
					<LinearGradient
						colors={["rgba(7,25,46,0.55)", "transparent"]}
						style={styles.bannerGradientTop}
					/>
					<LinearGradient
						colors={["transparent", "#07192e"]}
						style={styles.bannerGradient}
					/>
				</View>

				{/* Profile header */}
				<View style={styles.profileSection}>
					<View style={styles.avatarRow}>
						<Image
							source={require("../assets/images/default-user.png")}
							style={styles.avatar}
						/>
						<View style={styles.avatarActions}>
							<FollowButton
								userId={id}
								followButtonPress={handleFollowUser}
								userFollowed={userFollowed}
								disabled={followButtonDisabled}
							/>
						</View>
					</View>

					<Text style={styles.username}>
						{profileData?.username ?? "—"}
					</Text>
					<Text style={styles.handle}>
						@{profileData?.username?.toLowerCase() ?? "—"}
					</Text>
					<Text style={styles.handle}>
						{"Membre depuis " +
							new Date(
								profileData?.created_at ?? ""
							).getFullYear()}{" "}
					</Text>
				</View>

				{/* Stats */}
				<View style={styles.statsRow}>
					<TouchableOpacity
						style={styles.statItem}
						onPress={() => openRelations("followers")}>
						<Text style={styles.statNum}>
							{formatCount(followersCount)}
						</Text>
						<Text
							style={styles.statLabel}
							numberOfLines={1}
							adjustsFontSizeToFit>
							Abonnés
						</Text>
					</TouchableOpacity>
					<TouchableOpacity
						style={styles.statItem}
						onPress={() => openRelations("following")}>
						<Text style={styles.statNum}>
							{formatCount(followingCount)}
						</Text>
						<Text
							style={styles.statLabel}
							numberOfLines={1}
							adjustsFontSizeToFit>
							Abonnements
						</Text>
					</TouchableOpacity>
					<View style={styles.statItem}>
						<Text style={styles.statNum}>{totalMovies}</Text>
						<Text style={styles.statLabel}>Films</Text>
					</View>
					<View style={styles.statItem}>
						<Text style={styles.statNum}>{totalShows}</Text>
						<Text style={styles.statLabel}>Séries</Text>
					</View>
					<View style={[styles.statItem, { borderRightWidth: 0 }]}>
						<Text
							style={styles.statNum}
							numberOfLines={1}
							adjustsFontSizeToFit>
							{formatRuntime(totalRuntime + totalShowsRuntime)}
						</Text>
						<Text style={styles.statLabel}>Visionnés</Text>
					</View>
				</View>

				{/* Divider */}
				<View style={styles.divider} />

				<BtnRow
					items={[
						{
							label: "Commentaires",
							icon: "chatbubble",
							route: "/commentary"
						}
					]}
				/>

				{/* Playlists */}
				<View style={styles.section}>
					{/* Historique */}

					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>Playlists</Text>
					</View>

					{historyPlaylist && historyPlaylist?.is_private && (
						<View>
							<View style={styles.playlistCard}>
								<View style={styles.playlistInfo}>
									<Text style={styles.playlistName}>
										Historique · Films
									</Text>
									<Text style={styles.playlistMeta}>
										{totalMovies} film
										{totalMovies !== 1 ? "s" : ""} ·{" "}
										{formatRuntime(totalRuntime)}
									</Text>
								</View>
							</View>
							<CarouselWatchList
								providers={historyPlaylist}
								mediaType="movie"
								showDivider={false}
							/>

							<View style={styles.playlistCard}>
								<View style={styles.playlistInfo}>
									<Text style={styles.playlistName}>
										Historique · Séries
									</Text>
									<Text style={styles.playlistMeta}>
										{totalShows} série
										{totalShows !== 1 ? "s" : ""} ·{" "}
										{formatRuntime(totalShowsRuntime)}
									</Text>
								</View>
							</View>
							<CarouselWatchList
								providers={historyPlaylist}
								mediaType="tv"
								showDivider={false}
							/>
						</View>
					)}

					{/* Autres playlists */}
					{otherPlaylists.length > 0 ? (
						otherPlaylists
							.filter((p) => !p.is_private)
							.flatMap((p) =>
								playlistSections(p.title).map((section) => (
									<View
										key={`${p.id}-${section.mediaType ?? "all"}`}>
										<View style={styles.playlistCard}>
											<View style={styles.playlistInfo}>
												<Text
													style={styles.playlistName}>
													{section.label
														? `${p.title} · ${section.label}`
														: p.title}
												</Text>
											</View>
										</View>
										<CarouselWatchList
											providers={p}
											mediaType={section.mediaType}
											showDivider={false}
										/>
									</View>
								))
							)
					) : (
						<Text style={styles.emptyPlaylists}>
							Aucune playlist créée
						</Text>
					)}
				</View>
			</ScrollView>
		</>
	);
}
