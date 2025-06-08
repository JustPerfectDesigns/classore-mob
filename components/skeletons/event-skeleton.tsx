import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'
import { Text } from '@/ui/typography'

export const EventSkeleton = () => {
	return (
		<View className='flex-row items-center gap-3 border-b border-b-soft-200 p-4'>
			<SkeletonLoaderGroup show>
				<SkeletonLoader radius={6} width={40} height={40} />

				<View className='gap-2'>
					<SkeletonLoader width={250} height={10} />

					<View className='flex-row gap-1 items-center'>
						<SkeletonLoader width={100} height={10} />
						<Text className='text-soft-200'>|</Text>
						<SkeletonLoader width={100} height={10} />
					</View>
				</View>
			</SkeletonLoaderGroup>
		</View>
	)
}