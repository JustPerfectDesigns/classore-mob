import * as React from "react";
import { type LayoutChangeEvent, Pressable } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Animated, {
	FadeIn,
	LinearTransition,
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";

type BundleTabProps = {
	tabs: Array<string>;
	selectedTab: string;
	setSelectedTab: React.Dispatch<React.SetStateAction<string>>;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export const BundleTab = ({
	selectedTab,
	setSelectedTab,
	tabs,
}: BundleTabProps) => {
	const indicatorPosition = useSharedValue(0);
	const indicatorWidth = useSharedValue(0);

	const tabWidths = React.useRef<Array<number>>([]);
	const initialLoadRef = React.useRef(true);
	const containerRef = React.useRef<ScrollView>(null);

	const onChange = React.useCallback(
		(value: string, index: number) => {
			// Calculate the position by summing the widths of all tabs before the selected tab
			const position = tabWidths.current
				.slice(0, index)
				.reduce((acc, width) => acc + width, 0);
			const width = tabWidths.current[index];

			// Animate the indicator position and width
			indicatorPosition.value = withTiming(position, { duration: 300 });
			indicatorWidth.value = withTiming(width, { duration: 300 });

			// Update the selected tab
			setSelectedTab(value);

			containerRef.current?.scrollTo({
				x: position - 40, // Adjust offset as needed
				animated: true,
			});
		},
		[setSelectedTab, indicatorPosition, indicatorWidth],
	);

	const onLayout = React.useCallback(
		(event: LayoutChangeEvent, index: number, tab: string) => {
			const { width } = event.nativeEvent.layout;
			tabWidths.current[index] = width;

			if (index === 0 && initialLoadRef.current) {
				indicatorWidth.value = width;
				initialLoadRef.current = false;
			}

			if (tab === selectedTab) {
				// Update indicator for selected tab
				const position = tabWidths.current
					.slice(0, index)
					.reduce((acc, w) => acc + w, 0);
				indicatorPosition.value = position;
				indicatorWidth.value = width;
			}
		},
		[indicatorPosition, indicatorWidth, selectedTab],
	);

	const animatedIndicatorStyle = useAnimatedStyle(() => {
		return {
			transform: [{ translateX: indicatorPosition.value }],
			width: indicatorWidth.value,
		};
	});

	// Set the first tab as active on load
	React.useEffect(() => {
		setSelectedTab(tabs[0]);
	}, [setSelectedTab, tabs[0]]);

	return (
		<ScrollView
			horizontal
			ref={containerRef}
			showsHorizontalScrollIndicator={false}
			contentContainerClassName="border-b border-b-soft-200"
		>
			<Animated.View
				style={animatedIndicatorStyle}
				className="h-0.5 absolute -bottom-0.5 left-0 w-16 bg-primary-300"
			/>
			{tabs.map((tab, index) => {
				const selected = tab === selectedTab;
				// const animatedTextStyle = getAnimatedTextStyle(index)

				return (
					<AnimatedPressable
						entering={FadeIn.duration(1000)}
						key={tab}
						onLayout={(event) => onLayout(event, index, tab)}
						onPress={() => onChange(tab, index)}
						className="flex-1 rounded-md items-center justify-center w-full p-2.5"
					>
						<Animated.Text
							// layout={LinearTransition.duration(1000)}
							// // style={animatedTextStyle}
							className={`text-center capitalize text-sm ${selected ? "text-primary-300" : "text-soft"}`}
						>
							{tab} Prep Bundle
						</Animated.Text>
					</AnimatedPressable>
				);
			})}
		</ScrollView>
	);
};
