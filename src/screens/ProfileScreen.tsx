import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
	ScrollView,
	View,
	Text,
	Image,
	Modal,
	TextInput,
	RefreshControl,
	TouchableOpacity,
	Pressable,
	Animated,
	Alert,
	ActivityIndicator
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";

import styles from "../styles/ProfileScreenStyle";
import CarouselWatchList from "../components/carousel/CarouselWatchList";
import { ErrorMessage } from "../components/common/ErrorMessage";
import { getUserProfile, getUserRelations } from "../services/ProfileService";
import { useRouter } from "expo-router";
import {
	createPlaylist,
	getMovieRuntime,
	getUserPlaylists
} from "@/src/services/PlaylistService";
import useSessionStore from "../zustand/sessionStore";
import Playlist from "../models/Playlist";
import {
	endScreenTracking,
	startScreenTracking
} from "../services/AnalyticsService";
import { playlistSections } from "../utils/playlistSections";
import FollowStats from "@/src/components/profile/FollowStats";
import WatchboxLoader from "@/src/components/common/WatchboxLoader";
import {
	avatarSource,
	bannerSource,
	userImageUrl
} from "@/src/utils/userImage";
import {
	pickAndUploadUserImage,
	removeUserImage,
	UserImageKind
} from "@/src/services/UserImageService";

// Adapté depuis l'ancien composant Stats
function formatRuntime(totalMinutes: number): string {
	if (!totalMinutes) return "0 min";
	const h = Math.floor(totalMinutes / 60);
	const months = Math.floor(h / 720);
	const days = Math.floor((h % 720) / 24);
	const hours = h % 24;
	const mins = totalMinutes % 60;
	const parts: string[] = [];
	if (months > 0) parts.push(`${months} mois`);
	if (days > 0) parts.push(`${days} j`);
	if (hours > 0) parts.push(`${hours} h`);
	if (mins > 0) parts.push(`${mins} min`);
	return parts.join(" ") || "0 min";
}

interface UserProfile {
	username: string;
	[key: string]: any;
}

function useSlideIn(visible: boolean) {
	const translateY = useRef(new Animated.Value(500)).current;
	useEffect(() => {
		Animated.spring(translateY, {
			toValue: visible ? 0 : 500,
			useNativeDriver: true,
			bounciness: 0,
			speed: 20
		}).start();
	}, [visible]);
	return translateY;
}

export default function ProfileScreen() {
	const [modalVisible, setModalVisible] = useState(false);
	const [playlistTitle, setPlaylistTitle] = useState("");
	const [isPrivate, setIsPrivate] = useState(false);
	const [totalMovies, setTotalMovies] = useState(0);
	const [totalShows, setTotalShows] = useState(0);
	const [totalShowsRuntime, setTotalShowsRuntime] = useState(0);
	const [totalRuntime, setTotalRuntime] = useState(0);
	const [profileData, setProfileData] = useState<UserProfile | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [userPlaylists, setUserPlaylists] = useState<Playlist[]>([]);
	const [refreshing, setRefreshing] = useState(false);
	const [followersCount, setFollowersCount] = useState(0);
	const [followingCount, setFollowingCount] = useState(0);
	const playlistSlide = useSlideIn(modalVisible);
	const router = useRouter();

	const currentUser = useSessionStore((state: any) => state.user);

	useEffect(() => {
		startScreenTracking("Profile");

		return () => {
			endScreenTracking();
		};
	}, []);

	useEffect(() => {
		setLoading(true);
		const userId = currentUser?.id;
		if (userId && typeof userId === "string") fetchData(userId);
		else {
			setError(true);
			setLoading(false);
		}
		if (refreshing) setRefreshing(false);
	}, [currentUser, refreshing]);

	const fetchStats = useCallback(() => {
		const userId = currentUser?.id;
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
	}, [currentUser]);

	useFocusEffect(fetchStats);

	// Compteurs abonnés / abonnements, rafraîchis à chaque retour sur l'écran
	const fetchRelationsCount = useCallback(() => {
		const userId = currentUser?.id;
		if (!userId) return;
		getUserRelations(userId).then((res) => {
			if (!res.success) return;
			setFollowersCount(res.data?.followers?.length ?? 0);
			setFollowingCount(res.data?.following?.length ?? 0);
		});
	}, [currentUser]);

	useFocusEffect(fetchRelationsCount);

	const openRelations = (type: "followers" | "following") => {
		const userId = currentUser?.id;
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
			if (profileRes.status === "fulfilled" && profileRes.value.success)
				setProfileData(profileRes.value.data);
			// L'API peut renvoyer autre chose qu'une liste (erreur, back injoignable) : on ne garde qu'un tableau
			const playlists =
				playlistRes.status === "fulfilled" && playlistRes.value.success
					? playlistRes.value.data
					: null;
			setUserPlaylists(Array.isArray(playlists) ? playlists : []);
		} catch {
			setError(true);
		} finally {
			setLoading(false);
		}
	};

	const handleSavePlaylist = async () => {
		const userId = currentUser?.id;
		if (!userId) return;
		const result = await createPlaylist({
			id: "",
			user_id: userId,
			title: playlistTitle,
			is_private: isPrivate,
			created_at: new Date()
		});
		if (result.success) {
			Toast.show({ type: "success", text1: "Playlist créée !" });
			setModalVisible(false);
			setPlaylistTitle("");
			setIsPrivate(false);
			fetchData(userId);
		} else {
			Toast.show({
				type: "error",
				text1: "Erreur",
				text2: result.message
			});
		}
	};

	const historyPlaylist = userPlaylists.find((p) => p.title === "Historique");
	const otherPlaylists = userPlaylists.filter(
		(p) => p.title !== "Historique"
	);

	// Photo de profil et bannière : galerie (recadrage), envoi au back, mise à jour immédiate
	const [uploadingImage, setUploadingImage] = useState<UserImageKind | null>(
		null
	);
	const imageField = (kind: UserImageKind) =>
		kind === "picture" ? "profile_picture_path" : "banner_path";

	const uploadImage = async (kind: UserImageKind) => {
		setUploadingImage(kind);
		try {
			const result = await pickAndUploadUserImage(kind);
			if (result.success) {
				setProfileData((p) =>
					p ? { ...p, [imageField(kind)]: result.path } : p
				);
				Toast.show({
					type: "success",
					text1:
						kind === "picture"
							? "Photo de profil mise à jour"
							: "Bannière mise à jour"
				});
			} else if (!result.cancelled) {
				Toast.show({ type: "error", text1: result.error });
			}
		} finally {
			setUploadingImage(null);
		}
	};

	const removeImage = async (kind: UserImageKind) => {
		if (await removeUserImage(kind)) {
			setProfileData((p) => (p ? { ...p, [imageField(kind)]: "" } : p));
		} else {
			Toast.show({
				type: "error",
				text1: "Impossible de retirer l'image."
			});
		}
	};

	const editImage = (kind: UserImageKind) => {
		const current = userImageUrl(profileData?.[imageField(kind)]);
		Alert.alert(
			kind === "picture" ? "Photo de profil" : "Bannière",
			undefined,
			[
				{
					text: "Choisir dans la galerie",
					onPress: () => uploadImage(kind)
				},
				...(current
					? [
							{
								text: "Retirer",
								style: "destructive" as const,
								onPress: () => removeImage(kind)
							}
						]
					: []),
				{ text: "Annuler", style: "cancel" as const }
			]
		);
	};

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
				{/* Bannière, avec les boutons par-dessus */}
				<View style={styles.bannerContainer}>
					<Image
						source={bannerSource(profileData?.banner_path)}
						style={styles.bannerImage}
					/>
					<LinearGradient
						colors={["transparent", "#0A1E38"]}
						style={styles.bannerGradient}
					/>
					<View style={styles.topBar}>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={() => editImage("banner")}
							disabled={uploadingImage !== null}
							accessibilityRole="button"
							accessibilityLabel="Changer la bannière">
							{uploadingImage === "banner" ? (
								<ActivityIndicator color="#FFFFFF" />
							) : (
								<Ionicons
									name="image-outline"
									size={20}
									color="#FFFFFF"
								/>
							)}
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.roundButton}
							onPress={() => router.push("/param" as any)}
							accessibilityRole="button"
							accessibilityLabel="Paramètres">
							<Ionicons
								name="settings-outline"
								size={20}
								color="#FFFFFF"
							/>
						</TouchableOpacity>
					</View>
				</View>

				{/* Identité */}
				<View style={styles.profileSection}>
					<TouchableOpacity
						onPress={() => editImage("picture")}
						disabled={uploadingImage !== null}
						activeOpacity={0.85}
						accessibilityRole="button"
						accessibilityLabel="Changer la photo de profil">
						<Image
							source={avatarSource(
								profileData?.profile_picture_path
							)}
							style={styles.avatar}
						/>
						{uploadingImage === "picture" && (
							<View style={styles.avatarLoading}>
								<ActivityIndicator color="#FFFFFF" />
							</View>
						)}
						<View style={styles.avatarBadge}>
							<Ionicons name="camera" size={14} color="#FFFFFF" />
						</View>
					</TouchableOpacity>
					<Text style={styles.username} numberOfLines={1}>
						{profileData?.username ?? "—"}
					</Text>
					<Text style={styles.handle}>
						@{profileData?.username?.toLowerCase() ?? "—"}
						{profileData?.created_at
							? ` · Membre depuis ${new Date(profileData.created_at).getFullYear()}`
							: ""}
					</Text>
					<FollowStats
						followersCount={followersCount}
						followingCount={followingCount}
						onPress={openRelations}
					/>
				</View>

				{/* Statistiques */}
				<View style={styles.statsCard}>
					<View style={styles.statsRow}>
						<View style={[styles.statItem, styles.statItemDivider]}>
							<View style={styles.statLabelRow}>
								<Ionicons
									name="film-outline"
									size={14}
									color="#c0d4f0"
								/>
								<Text style={styles.statLabel}>Films vus</Text>
							</View>
							<Text style={styles.statNum}>{totalMovies}</Text>
						</View>
						<View style={styles.statItem}>
							<View style={styles.statLabelRow}>
								<Ionicons
									name="tv-outline"
									size={14}
									color="#c0d4f0"
								/>
								<Text style={styles.statLabel}>
									Séries vues
								</Text>
							</View>
							<Text style={styles.statNum}>{totalShows}</Text>
						</View>
					</View>
					<View style={styles.statTotal}>
						<View style={styles.statLabelRow}>
							<Ionicons
								name="time-outline"
								size={14}
								color="#c0d4f0"
							/>
							<Text style={styles.statLabel}>
								Temps total de visionnage
							</Text>
						</View>
						<Text
							style={styles.statNum}
							numberOfLines={1}
							adjustsFontSizeToFit>
							{formatRuntime(totalRuntime + totalShowsRuntime)}
						</Text>
					</View>
				</View>

				{/* Raccourcis : commentaires et notifications */}
				<View style={styles.shortcuts}>
					<TouchableOpacity
						style={styles.shortcut}
						onPress={() => router.push("/commentary" as any)}
						activeOpacity={0.8}
						accessibilityRole="button">
						<Ionicons
							name="chatbubble-outline"
							size={18}
							color="#FFFFFF"
						/>
						<Text style={styles.shortcutText}>Commentaires</Text>
					</TouchableOpacity>
					<TouchableOpacity
						style={styles.shortcut}
						onPress={() => router.push("/notifs" as any)}
						activeOpacity={0.8}
						accessibilityRole="button">
						<Ionicons
							name="notifications-outline"
							size={18}
							color="#FFFFFF"
						/>
						<Text style={styles.shortcutText}>Notifications</Text>
					</TouchableOpacity>
				</View>

				{/* Playlists */}
				<View style={styles.section}>
					{/* Historique */}

					<View style={styles.sectionHeader}>
						<Text style={styles.sectionTitle}>Mes Playlists</Text>
						<TouchableOpacity
							style={styles.btnAdd}
							onPress={() => setModalVisible(true)}
							accessibilityRole="button"
							accessibilityLabel="Créer une playlist">
							<Ionicons name="add" size={20} color="#FFFFFF" />
						</TouchableOpacity>
					</View>

					{/* Same "Historique" playlist, shown in two parts: movies, then series */}
					{historyPlaylist && (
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
								{historyPlaylist.is_private ? (
									<View style={styles.badgePrivate}>
										<Text style={styles.badgePrivateText}>
											Privée
										</Text>
									</View>
								) : (
									<View style={styles.badge}>
										<Text style={styles.badgeText}>
											Publique
										</Text>
									</View>
								)}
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
								{historyPlaylist.is_private ? (
									<View style={styles.badgePrivate}>
										<Text style={styles.badgePrivateText}>
											Privée
										</Text>
									</View>
								) : (
									<View style={styles.badge}>
										<Text style={styles.badgeText}>
											Publique
										</Text>
									</View>
								)}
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
						otherPlaylists.flatMap((p) =>
							playlistSections(p.title).map((section) => (
								<View
									key={`${p.id}-${section.mediaType ?? "all"}`}>
									<View style={styles.playlistCard}>
										<View style={styles.playlistInfo}>
											<Text style={styles.playlistName}>
												{section.label
													? `${p.title} · ${section.label}`
													: p.title}
											</Text>
										</View>
										{p.is_private ? (
											<View style={styles.badgePrivate}>
												<Text
													style={
														styles.badgePrivateText
													}>
													Privée
												</Text>
											</View>
										) : (
											<View style={styles.badge}>
												<Text style={styles.badgeText}>
													Publique
												</Text>
											</View>
										)}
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

				{/* Déconnexion */}
				<TouchableOpacity
					style={styles.btnLogout}
					onPress={useSessionStore.getState().signOut}>
					<Ionicons
						name="log-out-outline"
						size={18}
						color="#ff4444"
					/>
					<Text style={styles.btnLogoutText}>Se déconnecter</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Modal bottom sheet */}
			<Modal
				animationType="fade"
				transparent
				visible={modalVisible}
				onRequestClose={() => setModalVisible(false)}>
				<Pressable
					style={styles.modalOverlay}
					onPress={() => setModalVisible(false)}>
					<Animated.View
						style={{ transform: [{ translateY: playlistSlide }] }}>
						<Pressable
							onPress={(e) => e.stopPropagation()}
							style={styles.modalSheet}>
							<View style={styles.modalHandle} />
							<Text style={styles.modalTitle}>
								Nouvelle playlist
							</Text>
							<TextInput
								style={styles.input}
								placeholder="Titre de la playlist"
								placeholderTextColor="rgba(255,255,255,0.25)"
								value={playlistTitle}
								onChangeText={setPlaylistTitle}
								autoFocus
							/>
							<Pressable
								style={styles.checkboxRow}
								onPress={() => setIsPrivate(!isPrivate)}>
								<View
									style={[
										styles.checkbox,
										isPrivate && styles.checkboxChecked
									]}
								/>
								<Text style={styles.checkboxLabel}>
									Rendre cette playlist privée
								</Text>
							</Pressable>
							<View style={styles.modalButtons}>
								<Pressable
									style={styles.btnCancel}
									onPress={() => setModalVisible(false)}>
									<Text style={styles.btnCancelText}>
										Annuler
									</Text>
								</Pressable>
								<Pressable
									style={styles.btnConfirm}
									onPress={handleSavePlaylist}>
									<Text style={styles.btnConfirmText}>
										Créer
									</Text>
								</Pressable>
							</View>
						</Pressable>
					</Animated.View>
				</Pressable>
			</Modal>
		</>
	);
}
