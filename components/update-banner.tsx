import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { captureError } from '@/utils/crash-reporting'
import * as Updates from 'expo-updates'
import * as React from 'react'
import { Pressable } from 'react-native'
import Animated, {
	useAnimatedStyle,
	useSharedValue,
	withSpring,
	withTiming,
} from 'react-native-reanimated'

export const UpdateBanner = () => {
	const translateY = useSharedValue(-100)
	const opacity = useSharedValue(0)

	const { isUpdatePending, isDownloading, isUpdateAvailable } = Updates.useUpdates()

	const slideIn = () => {
		'worklet'
		translateY.value = withSpring(0, {
			damping: 15,
			stiffness: 120,
		})
		opacity.value = withTiming(1, { duration: 300 })
	}

	// const slideOut = (callback = () => {}) => {
	// 	'worklet'
	// 	translateY.value = withTiming(-100, {
	// 		duration: 500,
	// 		easing: Easing.out(Easing.exp),
	// 	})
	// 	opacity.value = withTiming(0, { duration: 300 })
	// 	if (callback) runOnJS(callback)()
	// }

	const onUpdate = async () => {
		try {
			if (isUpdatePending) {
				await Updates.reloadAsync()
			} else {
				await Updates.fetchUpdateAsync()
			}
		} catch (error) {
			captureError({
				error,
				type: 'FATAL',
				name: 'UpdateBanner - Error fetching update',
			})
		}
	}

	const bannerStyle = useAnimatedStyle(() => ({
		transform: [{ translateY: translateY.value }],
		opacity: opacity.value,
	}))

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (isUpdateAvailable) {
			slideIn()
		}
	}, [isUpdateAvailable])

	if (!isUpdateAvailable) return null

	return (
		<Animated.View
			style={bannerStyle}
			className='pt-safe pb-4 bg-primary-300 gap-4 w-full flex-row items-center px-5 py-2'>
			<View className='size-9 bg-primary-100 items-center justify-center rounded-full'>
				<IconImage
					source={require('@/assets/icons/download-line.svg')}
					className='size-5'
					tintColor={colors.primary[500]}
				/>
			</View>

			<Text className='text-blue-25 font-bold text-white'>Update available</Text>

			<Pressable
				disabled={isDownloading}
				onPress={onUpdate}
				className='ml-auto bg-primary-300 active:opacity-50 px-3 py-1 rounded-full'>
				<Text className='text-blue-25 text-xs text-primary-200 font-semibold'>
					{isDownloading ? 'Downloading...' : isUpdatePending ? 'Reload' : 'Download'}
				</Text>
			</Pressable>
		</Animated.View>
	)
}
