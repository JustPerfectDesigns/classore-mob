import { getOrdinal } from '@/lib/number'
import { useGetProfileQuery } from '@/services/queries/profile'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'

export const Metrics = () => {
	const { data } = useGetProfileQuery()

	return (
		<View className='flex-row gap-4 flex-wrap'>
			<View className='p-4 w-[47%] rounded-lg border border-soft-200 flex-row gap-3'>
				<View className='rounded-full size-7 border border-soft-200 items-center justify-center'>
					<Image
						source={require('@/assets/icons/trophy-02.svg')}
						className='size-4'
					/>
				</View>

				<View className='gap-2'>
					<Text variant='bold'>{getOrdinal(data?.ranking ?? 0)}</Text>
					<Text className='text-xs text-soft'>Ranking</Text>
				</View>
			</View>

			<View className='p-4 w-[47%] rounded-lg border border-soft-200 flex-row gap-3'>
				<View className='rounded-full size-7 border border-soft-200 items-center justify-center'>
					<Image
						source={require('@/assets/icons/user-add.svg')}
						className='size-4'
					/>
				</View>

				<View className='gap-2'>
					<Text variant='bold'>{data?.referrals ?? 0}</Text>
					<Text className='text-xs text-soft'>Referrals</Text>
				</View>
			</View>

			<View className='p-4 basis-[47.8%] rounded-lg border border-soft-200 flex-row gap-3'>
				<View className='rounded-full size-7 border border-soft-200 items-center justify-center'>
					<Image
						source={require('@/assets/icons/flash.svg')}
						className='size-4'
					/>
				</View>

				<View className='gap-2'>
					<Text variant='bold'>{data?.streak ?? 0}</Text>
					<Text className='text-xs text-soft'>Streak</Text>
				</View>
			</View>

			<View className='p-4 basis-[47.8%] rounded-lg border border-soft-200 flex-row gap-3'>
				<View className='rounded-full size-7 border border-soft-200 items-center justify-center'>
					<Image
						source={require('@/assets/icons/target.svg')}
						className='size-4'
					/>
				</View>

				<View className='gap-2'>
					<Text variant='bold'>{data?.quiz_points ?? 0}</Text>
					<Text className='text-xs text-soft'>Quiz points</Text>
				</View>
			</View>
		</View>
	)
}