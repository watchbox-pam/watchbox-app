import React, { useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	Alert,
	Animated,
	Modal,
	Pressable,
	TouchableOpacity,
	View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import StyledText from "@/src/components/common/StyledText";
import Review from "@/src/models/Review";
import { ReportReason } from "@/src/services/ReviewService";
import styles, {
	DANGER_COLOR,
	MUTED_COLOR
} from "@/src/styles/CommentActionsSheetStyle";

const REPORT_REASONS: { reason: ReportReason; label: string }[] = [
	{ reason: "spoiler", label: "Spoiler non signalé" },
	{ reason: "spam", label: "C'est du spam" },
	{ reason: "harassment", label: "Harcèlement ou intimidation" },
	{ reason: "hate", label: "Propos haineux" },
	{ reason: "inappropriate", label: "Contenu inapproprié" },
	{ reason: "other", label: "Autre chose" }
];

type Step = "menu" | "report" | "reported";

interface CommentActionsSheetProps {
	// Commentaire sur lequel on a fait un appui long (null = menu fermé)
	review: Review | null;
	// Commentaire de l'utilisateur connecté : « Modifier » et « Supprimer » au lieu de « Signaler »
	isMine: boolean;
	onClose: () => void;
	onEdit: (review: Review) => void;
	onDelete: (review: Review) => Promise<boolean>;
	onReport: (review: Review, reason: ReportReason) => Promise<boolean>;
}

interface OptionProps {
	icon: React.ComponentProps<typeof Ionicons>["name"];
	label: string;
	danger?: boolean;
	onPress: () => void;
}

function Option({ icon, label, danger, onPress }: OptionProps) {
	const color = danger ? DANGER_COLOR : "#fff";
	return (
		<TouchableOpacity
			style={styles.option}
			onPress={onPress}
			accessibilityRole="button">
			<Ionicons
				name={icon}
				size={20}
				color={color}
				style={styles.optionIcon}
			/>
			<StyledText
				style={[styles.optionText, danger && styles.optionDanger]}>
				{label}
			</StyledText>
		</TouchableOpacity>
	);
}

/**
 * Menu d'actions d'un commentaire (appui long), comme Instagram :
 * modifier ou supprimer son commentaire, copier le texte, signaler celui d'un autre (avec un motif).
 */
const CommentActionsSheet: React.FC<CommentActionsSheetProps> = ({
	review,
	isMine,
	onClose,
	onEdit,
	onDelete,
	onReport
}) => {
	const insets = useSafeAreaInsets();
	const [step, setStep] = useState<Step>("menu");
	const [busy, setBusy] = useState(false);
	const translateY = useRef(new Animated.Value(400)).current;
	const visible = review !== null;

	// Le menu monte depuis le bas à chaque ouverture, et repart du premier écran
	useEffect(() => {
		if (!visible) return;
		setStep("menu");
		setBusy(false);
		translateY.setValue(400);
		Animated.spring(translateY, {
			toValue: 0,
			useNativeDriver: true,
			bounciness: 0,
			speed: 18
		}).start();
	}, [visible, translateY]);

	if (!review) return null;

	const confirmDelete = () => {
		Alert.alert(
			"Supprimer le commentaire ?",
			review.parentId == null
				? "Ses réponses seront aussi supprimées."
				: undefined,
			[
				{ text: "Annuler", style: "cancel" },
				{
					text: "Supprimer",
					style: "destructive",
					onPress: async () => {
						setBusy(true);
						const ok = await onDelete(review);
						setBusy(false);
						if (ok) onClose();
					}
				}
			]
		);
	};

	const copyText = async () => {
		onClose();
		if (!review.comment) return;
		await Clipboard.setStringAsync(review.comment);
	};

	const sendReport = async (reason: ReportReason) => {
		setBusy(true);
		const ok = await onReport(review, reason);
		setBusy(false);
		if (ok) setStep("reported");
	};

	const renderContent = () => {
		if (busy) {
			return (
				<View style={styles.done}>
					<ActivityIndicator color="#fff" />
				</View>
			);
		}

		if (step === "report") {
			return (
				<>
					<StyledText style={styles.title}>Signaler</StyledText>
					<StyledText style={styles.subtitle}>
						Pourquoi signales-tu ce commentaire ?
					</StyledText>
					{REPORT_REASONS.map(({ reason, label }) => (
						<View key={reason}>
							<View style={styles.separator} />
							<TouchableOpacity
								style={styles.option}
								onPress={() => sendReport(reason)}
								accessibilityRole="button">
								<StyledText style={styles.optionText}>
									{label}
								</StyledText>
								<Ionicons
									name="chevron-forward"
									size={18}
									color={MUTED_COLOR}
								/>
							</TouchableOpacity>
						</View>
					))}
				</>
			);
		}

		if (step === "reported") {
			return (
				<View style={styles.done}>
					<Ionicons
						name="checkmark-circle-outline"
						size={56}
						color="#4CD964"
					/>
					<StyledText style={styles.title}>
						Merci pour ton signalement
					</StyledText>
					<StyledText style={styles.subtitle}>
						Ce commentaire ne t'est plus affiché.
					</StyledText>
					<TouchableOpacity
						style={styles.doneButton}
						onPress={onClose}>
						<StyledText style={styles.doneButtonText}>
							OK
						</StyledText>
					</TouchableOpacity>
				</View>
			);
		}

		return (
			<>
				{isMine && (
					<Option
						icon="create-outline"
						label="Modifier"
						onPress={() => {
							onClose();
							onEdit(review);
						}}
					/>
				)}
				<Option
					icon="copy-outline"
					label="Copier le texte"
					onPress={copyText}
				/>
				{isMine ? (
					<Option
						icon="trash-outline"
						label="Supprimer"
						danger
						onPress={confirmDelete}
					/>
				) : (
					<Option
						icon="flag-outline"
						label="Signaler"
						danger
						onPress={() => setStep("report")}
					/>
				)}
			</>
		);
	};

	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			statusBarTranslucent
			navigationBarTranslucent
			onRequestClose={onClose}>
			<Pressable
				style={styles.backdrop}
				onPress={busy ? undefined : onClose}>
				{/* Pressable vide : un appui dans le menu ne le ferme pas */}
				<Pressable>
					<Animated.View
						style={[
							styles.sheet,
							{
								paddingBottom: insets.bottom + 12,
								transform: [{ translateY }]
							}
						]}>
						<View style={styles.handle} />
						{renderContent()}
					</Animated.View>
				</Pressable>
			</Pressable>
		</Modal>
	);
};

export default CommentActionsSheet;
