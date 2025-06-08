import { IS_ANDROID } from '@/constants/platform'
import { colors } from '@/theme/colors'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { ActivityIndicator, Modal } from 'react-native'

type FullScreenLoaderProps = {
	visible: boolean
	text?: string
}

export const FullScreenLoader = ({ visible, text }: FullScreenLoaderProps) => {
	return (
		<Modal
			animationType='fade'
			transparent
			visible={visible}
			statusBarTranslucent>
			<View className='flex-1 bg-black/50'>
				<View className='flex-1 items-center justify-center'>
					<ActivityIndicator
						size={IS_ANDROID ? 52 : 'large'}
						color={colors.primary[100]}
					/>
					{text && <Text className='mt-2 text-center text-white'>{text}</Text>}
				</View>
			</View>
		</Modal>
	)
}
