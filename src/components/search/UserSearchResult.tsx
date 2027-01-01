import { avatarSource } from "@/src/utils/userImage";
import { Image, Text, TouchableOpacity } from "react-native";
import UserSearchResultModel from "@/src/models/UserSearchResultModel";
import { router } from "expo-router";
import userSearchStyles from "@/src/styles/UserSearchStyle";
import useSessionStore from "@/src/zustand/sessionStore";

export default function UserSearchResult({
	user
}: {
	user: UserSearchResultModel;
}) {
	const currentUser = useSessionStore((state: any) => state.user);

	return (
		<TouchableOpacity
			key={user.id}
			onPress={() =>
				router.push(
					currentUser.id == user.id
						? "/(app)/(tabs)/profile"
						: {
								pathname: "/(app)/(tabs)/user/[id]",
								params: { id: user.id }
							}
				)
			}
			style={userSearchStyles.userCard}>
			<Image
				style={userSearchStyles.userProfilePicture}
				source={avatarSource(user.profile_picture_path)}
			/>
			<Text style={userSearchStyles.userName} numberOfLines={2}>
				{user.username}
			</Text>
		</TouchableOpacity>
	);
}
