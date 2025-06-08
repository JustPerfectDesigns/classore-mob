import * as React from "react";
import { type LayoutChangeEvent, Pressable, ScrollView } from "react-native";
import Animated, {
	LinearTransition,
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from "react-native-reanimated";
import { twMerge } from "tailwind-merge";

type TabsProps = {
	className?: string;
	triggerClassName?: string;
	tabs: Array<string>;
	selectedTab: string;
	setSelectedTab: React.Dispatch<React.SetStateAction<string>>;
};

export const Tabs = ({
	className,
	triggerClassName,
	tabs,
	selectedTab,
	setSelectedTab,
}: TabsProps) => {
	const indicatorPosition = useSharedValue(0)
	const indicatorWidth = useSharedValue(0)

	const tabWidths = React.useRef<Array<number>>([])
	const initialLoadRef = React.useRef(true)
	const containerRef = React.useRef<ScrollView>(null)

	const onChange = React.useCallback(
		(value: string, index: number) => {
			// Calculate the position by summing the widths of all tabs before the selected tab
			const position = tabWidths.current
				.slice(0, index)
				.reduce((acc, width) => acc + width, 0)
			const width = tabWidths.current[index]

			// Animate the indicator position and width
			indicatorPosition.value = withTiming(position, { duration: 300 })
			indicatorWidth.value = withTiming(width, { duration: 300 })

			// Update the selected tab
			setSelectedTab(value)

			containerRef.current?.scrollTo({
				x: position - 40, // Adjust offset as needed
				animated: true,
			})
		},
		[setSelectedTab, indicatorPosition, indicatorWidth]
	)

	const onLayout = React.useCallback(
		(event: LayoutChangeEvent, index: number, tab: string) => {
			const { width } = event.nativeEvent.layout
			tabWidths.current[index] = width

			if (index === 0 && initialLoadRef.current) {
				indicatorWidth.value = width
				initialLoadRef.current = false
			}

			if (tab === selectedTab) {
				// Update indicator for selected tab
				const position = tabWidths.current
					.slice(0, index)
					.reduce((acc, w) => acc + w, 0)
				indicatorPosition.value = position
				indicatorWidth.value = width
			}
		},
		[indicatorPosition, indicatorWidth, selectedTab]
	)

	const animatedIndicatorStyle = useAnimatedStyle(() => {
		return {
			transform: [{ translateX: indicatorPosition.value }],
			width: indicatorWidth.value,
		}
	})

	// Set the first tab as active on load
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useLayoutEffect(() => {
		setSelectedTab(tabs[0])
	}, [])

	return (
		<ScrollView
			horizontal
			ref={containerRef}
			showsHorizontalScrollIndicator={false}
			showsVerticalScrollIndicator={false}
			contentContainerClassName={twMerge('relative', className)}>
			<Animated.View
				style={animatedIndicatorStyle}
				className='h-full absolute top-0 rounded-md left-0 bg-[#F1ECF9]'
			/>

			{tabs.map((tab, index) => {
				const selected = tab === selectedTab
				return (
					<Pressable
						key={tab}
						onPress={() => onChange(tab, index)}
						onLayout={event => onLayout(event, index, tab)}
						className={twMerge(
							'rounded-md justify-center flex-1 py-2.5 px-6',
							triggerClassName
						)}>
						<Animated.Text
							layout={LinearTransition.duration(1000)}
							className={`text-center font-geist-regular capitalize text-sm ${selected ? 'font-geist-medium text-primary-300' : 'font-geist-regular text-soft'}`}>
							{tab}
						</Animated.Text>
					</Pressable>
				)
			})}
		</ScrollView>
	)
};
