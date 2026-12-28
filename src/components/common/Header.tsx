import { ReactNode } from "react";
import { View } from "react-native";
import IconCalendar from "@/src/components/icons/IconCalendar";
import styles from "@/src/styles/HeaderStyle";
import StyledText from "@/src/components/common/StyledText";

// Titre d'écran aligné à gauche + bouton calendrier ; "left" remplace le titre
const Header = ({ title, left }: { title?: string; left?: ReactNode }) => {
	return (
		<View style={styles.container}>
			{left ?? (
				<StyledText
					style={[styles.title, { flex: 1 }]}
					numberOfLines={1}
					ellipsizeMode="tail">
					{title}
				</StyledText>
			)}
			<IconCalendar />
		</View>
	);
};

export default Header;
