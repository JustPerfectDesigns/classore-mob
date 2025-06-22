import * as Haptics from 'expo-haptics'
import React, { useState } from 'react'
import { TouchableOpacity } from 'react-native'
import Animated, {
	interpolate,
	interpolateColor,
	useAnimatedStyle,
	useSharedValue,
	withTiming,
} from 'react-native-reanimated'
import { View } from './lean-view'

// Create styled components
const AnimatedView = Animated.createAnimatedComponent(View)
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity)

type AnimatedSwitchProps = {
	value: boolean
	onValueChange?: (value: boolean) => void
	disabled?: boolean
	activeColor?: string
	inactiveColor?: string
	thumbColor?: string
	size?: 'small' | 'medium' | 'large'
}

export const AnimatedSwitch = ({
	value = false,
	onValueChange,
	disabled = false,
	activeColor = '#4CAF50',
	inactiveColor = '#E0E0E0',
	thumbColor = '#FFFFFF',
	size = 'medium', // 'small', 'medium', 'large'
}: AnimatedSwitchProps) => {
	const [isEnabled, setIsEnabled] = useState(value)
	const switchTranslate = useSharedValue(value ? 1 : 0)

	// Size configurations with Tailwind classes
	const sizeConfig = {
		small: {
			containerClass: 'w-10 h-6',
			thumbClass: 'w-[18px] h-[18px]',
			width: 40,
			height: 24,
			thumbSize: 18,
			padding: 3,
		},
		medium: {
			containerClass: 'w-[50px] h-[30px]',
			thumbClass: 'w-6 h-6',
			width: 50,
			height: 30,
			thumbSize: 24,
			padding: 3,
		},
		large: {
			containerClass: 'w-[60px] h-9',
			thumbClass: 'w-[30px] h-[30px]',
			width: 60,
			height: 36,
			thumbSize: 30,
			padding: 3,
		},
	}

	const config = sizeConfig[size]

	const toggleSwitch = async () => {
		if (disabled) return

		const newValue = !isEnabled
		setIsEnabled(newValue)

		// Haptic feedback
		await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

		// Animate
		switchTranslate.value = withTiming(newValue ? 1 : 0, {
			duration: 200,
		})

		// Callback
		onValueChange?.(newValue)
	}

	// Animated styles for the container
	const containerAnimatedStyle = useAnimatedStyle(() => {
		const backgroundColor = interpolateColor(
			switchTranslate.value,
			[0, 1],
			[inactiveColor, activeColor]
		)

		return {
			backgroundColor,
			opacity: disabled ? 0.5 : 1,
		}
	})

	// Animated styles for the thumb
	const thumbAnimatedStyle = useAnimatedStyle(() => {
		const translateX = interpolate(
			switchTranslate.value,
			[0, 1],
			[0, config.width - config.thumbSize - config.padding * 2]
		)

		const scale = interpolate(switchTranslate.value, [0, 0.5, 1], [1, 1.1, 1])

		return {
			transform: [{ translateX }, { scale }],
		}
	})

	return (
		<AnimatedTouchableOpacity
			className='active:opacity-80'
			onPress={toggleSwitch}
			disabled={disabled}>
			<AnimatedView
				className={`${
					config.containerClass
				} rounded-full justify-center p-[3px] shadow-sm ${disabled ? 'opacity-50' : ''}`}
				style={[containerAnimatedStyle]}>
				<AnimatedView
					className={`${config.thumbClass} rounded-full shadow-sm`}
					style={[{ backgroundColor: thumbColor }, thumbAnimatedStyle]}
				/>
			</AnimatedView>
		</AnimatedTouchableOpacity>
	)
}
