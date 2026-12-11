import { StyleSheet, Text, TouchableOpacity } from "react-native";
import React from "react";

export default function FollowButton({
	userId,
	followButtonPress,
	userFollowed,
	disabled = false
}: {
	userId: string;
	followButtonPress: (userId: string) => void;
	userFollowed: boolean;
	disabled?: boolean;
}) {
	return (
		<TouchableOpacity
			disabled={disabled}
			style={[
				userFollowed
					? styles.btnFollowActive
					: styles.btnFollowInactive,
				disabled && { opacity: 0.6 }
			]}
			onPress={() => followButtonPress(userId)}>
			<Text
				style={
					userFollowed
						? styles.btnFollowTextActive
						: styles.btnFollowTextInactive
				}>
				{userFollowed ? "Suivi" : "Suivre"}
			</Text>
		</TouchableOpacity>
	);
}

export const styles = StyleSheet.create({
	btnFollowInactive: {
		backgroundColor: "rgba(30,144,255,0.12)",
		borderWidth: 1,
		borderColor: "rgba(30,144,255,0.35)",
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 20
	},
	btnFollowTextInactive: {
		color: "#5BAAFF",
		fontSize: 12,
		fontWeight: "500"
	},
	btnFollowActive: {
		backgroundColor: "#5BAAFF",
		borderWidth: 1,
		borderColor: "rgb(30, 31, 34)",
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 20
	},
	btnFollowTextActive: {
		color: "rgb(29, 44, 58)",
		fontSize: 12,
		fontWeight: "500"
	}
});
