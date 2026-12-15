import { ReactNode } from "react";
import { View } from "react-native";
import IconCalendar from "@/src/components/icons/IconCalendar";
import styles from "@/src/styles/HeaderStyle";
import StyledText from "@/src/components/StyledText";

// "left" replaces the title (e.g. the Films / Séries switch of the home)
const Header = ({
	title,
	left,
	showCalendar = true
}: {
	title?: string;
	left?: ReactNode;
	showCalendar?: boolean;
}) => {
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
			{showCalendar && <IconCalendar />}
		</View>
	);
};

export default Header;
