import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { ActionSheetIOS, Alert, Platform } from "react-native";

type Kind = "profile_picture" | "banner";
const CONFIG = {
	profile_picture: { aspect: [1, 1] as [number, number], width: 512 },
	banner: { aspect: [3, 1] as [number, number], width: 1500 }
};

export function useProfileImage(kind: Kind) {
	const [loading, setLoading] = useState<boolean>(false);

	const handleResult = async (res: ImagePicker.ImagePickerResult) => {
		if (res.canceled) return;
		try {
			setLoading(true);
			const img = await ImageManipulator.manipulateAsync(
				res.assets[0].uri,
				[{ resize: { width: CONFIG[kind].width } }],
				{ compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
			);
			return { success: true, image: img };
		} catch (error) {
			Alert.alert("Erreur", "L'upload a échoué.");
			return { success: false, image: null };
		} finally {
			setLoading(false);
		}
	};

	const fromLibrary = async () => {
		const permission = await ImagePicker.getMediaLibraryPermissionsAsync();
		if (!permission.granted) {
			return Alert.alert(
				"Accès refusé",
				"Autorise l'accès à tes photos dans les réglages."
			);
		}
		handleResult(
			await ImagePicker.launchImageLibraryAsync({
				mediaTypes: ["images"],
				allowsEditing: true,
				aspect: CONFIG[kind].aspect,
				quality: 1
			})
		);
	};

	const fromCamera = async () => {
		const permission = await ImagePicker.getCameraPermissionsAsync();
		if (!permission.granted) {
			return Alert.alert(
				"Accès refusé",
				"Autorise l'appareil photo dans les réglages."
			);
		}
		handleResult(
			await ImagePicker.launchCameraAsync({
				allowsEditing: true,
				aspect: CONFIG[kind].aspect,
				quality: 1
			})
		);
	};

	const openMenu = (hasImage: boolean, onRemove: () => void) => {
		const options = [
			"Choisir dans la galerie",
			"Prendre une photo",
			...(hasImage ? ["Supprimer"] : []),
			"Annuler"
		];
		const cancelIndex = options.length - 1;
		const destructiveIndex = hasImage ? 2 : undefined;

		const onSelect = (i: number) => {
			if (i === 0) fromLibrary();
			if (i === 1) fromCamera();
			else if (hasImage && i === 2) onRemove();
		};

		if (Platform.OS === "ios") {
			ActionSheetIOS.showActionSheetWithOptions(
				{
					options,
					cancelButtonIndex: cancelIndex,
					destructiveButtonIndex: destructiveIndex
				},
				onSelect
			);
		} else {
			// Android : Alert avec boutons (3 max) ou une lib de bottom sheet
			Alert.alert("Photo", undefined, [
				{ text: "Galerie", onPress: fromLibrary },
				{ text: "Appareil photo", onPress: fromCamera },
				...(hasImage
					? [
							{
								text: "Supprimer",
								style: "destructive" as const,
								onPress: onRemove
							}
						]
					: [])
			]);
		}
	};

	return { loading, openMenu };
}
