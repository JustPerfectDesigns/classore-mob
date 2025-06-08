import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import Animated from 'react-native-reanimated'

export const UpdateBanner = () => {
	return (
		<Animated.View className='pb-4 px-4 justify-center bg-primary-300 items-center gap-2 pt-safe-offset-1'>
			<View>
				<Text>Update available</Text>
			</View>
		</Animated.View>
	)
}
