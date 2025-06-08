import { useGetReferralPointsQuery } from '@/services/queries/referral'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { SkeletonLoader } from '@/ui/skeleton-loader'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import { Pressable } from 'react-native'

export const PointsCard = () => {
	const router = useRouter()
	const { data, isPending } = useGetReferralPointsQuery()

	return (
		<View className='p-4 mt-3 relative flex-row items-center gap-4 bg-primary-300 mx-6 rounded-xl'>
			<IconImage
				source={require('@/assets/icons/coins.svg')}
				className='size-60 absolute -bottom-30 opacity-5 right-0'
			/>

			<View className='size-10 rounded-full items-center justify-center bg-[rgba(255,255,255,0.1)]'>
				<IconImage source={require('@/assets/icons/coins.svg')} className='size-6' />
			</View>

			<View>
				<SkeletonLoader show={isPending}>
					<Text variant='bold' className='text-white'>
						{data?.data.total_available_points ?? 0} point
						{(data?.data.total_available_points ?? 0) <= 1 ? '' : 's'}
					</Text>
				</SkeletonLoader>
				<Text className='text-xs text-white/60'>Classore Points</Text>
			</View>

			<Pressable
				onPress={() => router.navigate('/dashboard/more/points-and-referral')}
				className='flex-row p-1 ml-auto items-center gap-1'>
				<Text variant='medium' className='text-white text-xs'>
					Claim Points
				</Text>
				<IconImage
					source={require('@/assets/icons/arrow-left-double-fill.svg')}
					className='size-5'
				/>
			</Pressable>
		</View>
	)
}