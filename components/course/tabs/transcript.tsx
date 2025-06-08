import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'

export const TranscriptTab = () => {
	return (
		<View className='p-4 justify-between'>
			<View className='flex-row items-center border-b border-b-soft-200 rounded-t-lg bg-white p-4 gap-4'>
				<View className='size-10 rounded-md bg-weak items-center justify-center'>
					<Image
						source={require('@/assets/icons/speak-line.svg')}
						className='size-5'
					/>
				</View>

				<View className='flex-1'>
					<Text variant='medium' className='text-main'>
						Transcript
					</Text>
					{/* <Text className='text-sm text-soft'>
						Kindly note that all resources provided here are for learning
						purposes only
					</Text> */}
				</View>
			</View>

			<View className='rounded-b-lg bg-white p-4'>
				<Text className='text-sm text-center text-soft'>
					No available transcript(s).
				</Text>
			</View>
		</View>
	)
}