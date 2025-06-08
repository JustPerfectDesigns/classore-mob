import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { SectionHeader } from './section-header'

export const NewMessages = () => {
	return (
		<View className='gap-4'>
			<SectionHeader
				title='New Messages'
				icon={require('@/assets/icons/message-line.svg')}
			/>

			<View className='px-5'>
				<View className='rounded-xl p-1 bg-white'>
					<View className='p-4 flex-row items-center gap-3 border-b border-b-soft-200'>
						<View className='bg-pink-200 size-12 rounded-lg' />

						<View className='flex-1 gap-1'>
							<View className='flex-row items-center justify-between gap-1'>
								<Text className='text-sm' variant='medium'>
									John Arowoka
								</Text>
								<Text className='text-primary-300 text-xs'>11:32 AM</Text>
							</View>

							<View className='flex-row items-center justify-between gap-4'>
								<Text
									className='text-sm flex-1 text-soft'
									numberOfLines={1}
									ellipsizeMode='tail'>
									Lorem ipsum dolor sit amet consectetur adipisicing elit.
									Ratione, impedit.
								</Text>
								<View className='size-5 rounded-full items-center justify-center bg-primary-200'>
									<Text className='text-xs text-primary-300' variant='bold'>
										2
									</Text>
								</View>
							</View>
						</View>
					</View>

					<View className='p-4 flex-row items-center gap-3'>
						<View className='bg-pink-200 size-12 rounded-lg' />

						<View className='flex-1 gap-1'>
							<View className='flex-row items-center justify-between gap-1'>
								<Text className='text-sm' variant='medium'>
									John Arowoka
								</Text>
								<Text className='text-primary-300 text-xs'>11:32 AM</Text>
							</View>

							<View className='flex-row items-center justify-between gap-4'>
								<Text
									className='text-sm flex-1 text-soft'
									numberOfLines={1}
									ellipsizeMode='tail'>
									Lorem ipsum dolor sit amet consectetur adipisicing elit.
									Ratione, impedit.
								</Text>
								<View className='size-5 rounded-full items-center justify-center bg-primary-200'>
									<Text className='text-xs text-primary-300' variant='bold'>
										2
									</Text>
								</View>
							</View>
						</View>
					</View>
				</View>
			</View>
		</View>
	)
}