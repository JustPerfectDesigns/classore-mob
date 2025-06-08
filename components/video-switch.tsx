import React from 'react'
import { TouchableOpacity } from 'react-native'
import Animated, {
	interpolateColor,
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated'

type VideoSwitchProps = {
	enabled: boolean
	onToggle: (enabled: boolean) => void
}

export const VideoSwitch = ({ enabled, onToggle }: VideoSwitchProps) => {
	const switchAnimation = useSharedValue(enabled ? 1 : 0)

	const toggleSwitch = () => {
		const newValue = enabled ? 0 : 1
		switchAnimation.value = withSpring(
			newValue,
			{
				damping: 15,
				stiffness: 150,
				mass: 1,
			},
			() => {
				runOnJS(onToggle)(!enabled)
			}
		)
	}

	const trackAnimatedStyle = useAnimatedStyle(() => {
		const backgroundColor = interpolateColor(
			switchAnimation.value,
			[0, 1],
			['#E5E5E5', '#6F42C1']
		)

		return {
			backgroundColor,
		}
	})

	const thumbAnimatedStyle = useAnimatedStyle(() => {
		const translateX = switchAnimation.value * 17

		return {
			transform: [{ translateX }],
		}
	})

	return (
		<TouchableOpacity
			className='p-1'
			onPress={toggleSwitch}
			activeOpacity={0.8}>
			<Animated.View
				className='w-12 h-8 rounded-full justify-center px-0.5'
				style={trackAnimatedStyle}>
				<Animated.View
					className='w-6 h-6 rounded-full bg-white shadow-md shadow-black/25'
					style={thumbAnimatedStyle}
				/>
			</Animated.View>
		</TouchableOpacity>
	)
}
