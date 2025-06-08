import { View } from "@/ui/lean-view";
import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface ContainerProps {
	className?: string;
	children: React.ReactNode;
	style?: StyleProp<ViewStyle>;
}

export const Container = ({ children, className, style }: ContainerProps) => {
	return (
		<SafeAreaView style={[styles.container, style]}>
			<View
				className={`flex-1 w-92vw mx-auto android:py-10 ios:py-3 ${className}`}
			>
				{children}
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#ffffff",
	},
});
