/* global jest */
// Reanimated ne tourne pas sous Jest : le loader animé est remplacé par une simple View
jest.mock("@/src/components/common/WatchboxLoader", () => {
	const { View } = require("react-native");
	return {
		__esModule: true,
		default: ({ testID, style }) => <View testID={testID} style={style} />
	};
});

// useSafeAreaInsets (en-têtes, barre de navigation) : valeurs fixes en test, sans SafeAreaProvider
jest.mock(
	"react-native-safe-area-context",
	() => require("react-native-safe-area-context/jest/mock").default
);
