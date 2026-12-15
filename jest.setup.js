/* global jest */
// Reanimated ne tourne pas sous Jest : le loader animé est remplacé par une simple View
jest.mock("@/src/components/common/WatchboxLoader", () => {
	const { View } = require("react-native");
	return {
		__esModule: true,
		default: ({ testID, style }) => <View testID={testID} style={style} />
	};
});
