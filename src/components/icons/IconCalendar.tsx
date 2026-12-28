import { StyleSheet, TouchableOpacity } from "react-native";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import CalendarIcon from "@/src/components/icons/CalendarIcon";

type RootStackParamList = {
	calendar: undefined;
};

// Bouton rond du calendrier des sorties (en-têtes d'écran)
const IconCalendar = () => {
	const navigation = useNavigation<NavigationProp<RootStackParamList>>();

	return (
		<TouchableOpacity
			style={styles.button}
			onPress={() => navigation.navigate("calendar")}
			accessibilityRole="button"
			accessibilityLabel="Calendrier des sorties">
			<CalendarIcon color="#ffffff" size={20} />
		</TouchableOpacity>
	);
};

const styles = StyleSheet.create({
	button: {
		width: 44,
		height: 44,
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "#1f4a80",
		backgroundColor: "#0F2E57",
		alignItems: "center",
		justifyContent: "center"
	}
});

export default IconCalendar;
