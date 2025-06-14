import { WifiIcon } from '@/assets/icons/wifi'
import { WifiOffIcon } from '@/assets/icons/wifi-off'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import NetInfo from '@react-native-community/netinfo'
import * as React from 'react'
import Animated, {
	Easing,
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
	withTiming,
} from 'react-native-reanimated'

export const NetworkBanner = () => {
	const translateY = useSharedValue(-100)
	const opacity = useSharedValue(0)
	const isConnected = useSharedValue<boolean | null>(true)
	const [isVisible, setIsVisible] = React.useState(false)
	const [hasNetwork, setHasNetwork] = React.useState<boolean | null>(true)

	const slideIn = () => {
		'worklet'
		translateY.value = withSpring(0, {
			damping: 15,
			stiffness: 120,
		})
		opacity.value = withTiming(1, { duration: 300 })
	}

	const slideOut = (callback = () => {}) => {
		'worklet'
		translateY.value = withTiming(-100, {
			duration: 500,
			easing: Easing.out(Easing.exp),
		})
		opacity.value = withTiming(0, { duration: 300 })
		if (callback) runOnJS(callback)()
	}

	// Handle network changes
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		const unsubscribe = NetInfo.addEventListener(state => {
			const connected = state.isConnected

			if (connected !== isConnected.value) {
				isConnected.value = connected
				setIsVisible(true)
				setHasNetwork(connected)

				// Slide in with new status
				slideIn()

				// If online, slide out after delay
				if (connected) {
					setTimeout(() => {
						slideOut(() => {
							setIsVisible(false)
						})
					}, 2000)
				}
			}
		})

		return unsubscribe
	}, [])

	// Animated styles
	const bannerStyle = useAnimatedStyle(() => ({
		transform: [{ translateY: translateY.value }],
		opacity: opacity.value,
		backgroundColor: isConnected.value ? '#4CAF50' : '#DF1C41',
	}))

	// Don't render if not visible (saves memory)
	if (!isVisible) return null

	return (
		<Animated.View
			style={bannerStyle}
			className='pb-4 px-4 justify-center items-center gap-2 pt-safe-offset-1'>
			{hasNetwork ? (
				<>
					<View className='flex-row items-center gap-2'>
						<WifiIcon color='#dcfce7' />
						<Text variant='bold' className='text-green-100 text-sm text-center'>
							You are back online
						</Text>
					</View>

					<Text className='text-green-100 text-center w-92vw leading-none text-sm'>
						Connection restored! You’re back online.
					</Text>
				</>
			) : (
				<>
					<View className='flex-row items-center gap-2'>
						<WifiOffIcon color='#fee2e2' />
						<Text
							variant='bold'
							className='text-red-100 capitalize text-sm text-center'>
							No internet connection
						</Text>
					</View>

					<Text className='text-red-100 text-center w-92vw leading-none text-sm'>
						You’re offline. Turn on your connection to continue.
					</Text>
				</>
			)}
		</Animated.View>
	)
}
