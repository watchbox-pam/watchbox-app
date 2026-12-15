import {
	Image,
	Pressable,
	RefreshControl,
	ScrollView,
	Text,
	TextInput,
	View
} from "react-native";
import BackButton from "@/src/components/BackButton";
import styles from "@/src/styles/ProfileCustomizationStyle";
import React, { useEffect, useState } from "react";
import Header from "@/src/components/Header";
import SettingCheckboxItem from "@/src/components/profile/Param/SettingCheckboxItem";
import useSessionStore from "@/src/zustand/sessionStore";
import { UserEditInfo } from "@/src/models/UserProfile";
import { useProfileImage } from "@/src/hooks/useProfileImage";

type Kind = "profile_picture" | "banner";

export default function ProfileCustomizationScreen() {
	const [userInfo, setUserInfo] = useState<UserEditInfo>();
	const [refreshing, setRefreshing] = useState(false);
	const [username, setUsername] = useState("");
	const [publicProfile, setPublicProfile] = useState(false);
	const [publicHistory, setPublicHistory] = useState(false);
	const [adultContent, setAdultContent] = useState(false);

	const profilePicture = useProfileImage("profile_picture");
	const bannerPicture = useProfileImage("banner");

	const currentUser = useSessionStore((state: any) => state.user);

	const getUserEditInfo = () => {
		try {
		} catch (e) {}
	};

	const removeImage = (kind: Kind) => {};

	const isAdult = (() => {
		if (!userInfo?.birthdate) return false;
		const birth = new Date(userInfo.birthdate);
		const today = new Date();
		let age = today.getFullYear() - birth.getFullYear();
		const m = today.getMonth() - birth.getMonth();
		if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
		return age >= 18;
	})();

	useEffect(() => {}, []);

	return (
		<>
			<ScrollView
				style={styles.container}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={() => setRefreshing(true)}
						tintColor="#1E90FF"
					/>
				}>
				<BackButton />
				<Header title={"Modifier votre profil"} showCalendar={false} />

				<View style={styles.formContainer}>
					<TextInput
						style={styles.input}
						placeholder="Pseudo"
						placeholderTextColor="#fff"
						value={username}
						onChangeText={setUsername}
					/>

					<Pressable
						onPress={() =>
							profilePicture.openMenu(
								!!userInfo?.profile_picture_path,
								() => removeImage("profile_picture")
							)
						}>
						<Image
							source={
								userInfo?.profile_picture_path
									? { uri: userInfo?.profile_picture_path }
									: require("@/src/assets/images/default-user.png")
							}
							contentFit="cover"
						/>
					</Pressable>

					<SettingCheckboxItem
						title="Profile Public"
						description="Profile visible à tous"
						checked={publicProfile}
						onToggle={() => setPublicProfile}
					/>

					<SettingCheckboxItem
						title="Historique"
						description="Historique visible pour tous"
						checked={publicHistory}
						onToggle={() => setPublicHistory}
					/>

					{isAdult && (
						<SettingCheckboxItem
							title="Contenu pour adultes"
							description="Contenu +18 ans"
							checked={adultContent}
							onToggle={() => setAdultContent}
						/>
					)}
					{/*<TextInput
						style={styles.input}
						placeholder="Adresse mail"
						placeholderTextColor="#fff"
						onChangeText={setEmail}
						autoCapitalize="none"
					/>
					<TextInput
						style={styles.input}
						placeholder="Mot de passe"
						placeholderTextColor="#fff"
						secureTextEntry
						onChangeText={setPassword}
					/>
					<TextInput
						style={styles.input}
						placeholder="Confirmation mot de passe"
						placeholderTextColor="#fff"
						secureTextEntry
						onChangeText={setConfirmPassword}
					/>*/}
				</View>
			</ScrollView>
		</>
	);
}
