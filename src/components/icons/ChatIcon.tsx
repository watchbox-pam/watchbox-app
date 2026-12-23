import Svg, { Path } from "react-native-svg";

export default function ChatIcon({
	color,
	size = 28
}: {
	color: string;
	size?: number;
}) {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24">
			<Path
				fill={color}
				d="M12 3C6.5 3 2 6.6 2 11c0 2.4 1.3 4.5 3.4 6L4.5 21l4.3-2.3c1 .2 2.1.3 3.2.3c5.5 0 10-3.6 10-8s-4.5-8-10-8m-4 9a1.25 1.25 0 1 1 0-2.5A1.25 1.25 0 0 1 8 12m4 0a1.25 1.25 0 1 1 0-2.5a1.25 1.25 0 0 1 0 2.5m4 0a1.25 1.25 0 1 1 0-2.5a1.25 1.25 0 0 1 0 2.5"
			/>
		</Svg>
	);
}
