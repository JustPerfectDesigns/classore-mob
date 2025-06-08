import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'

export const ReviewSkeleton = () => {
	return (
		<View className='p-5 mx-5 rounded-xl min-w-80 mb-4 gap-3 bg-white'>
			<SkeletonLoaderGroup show={true}>
				<SkeletonLoader width={150} height={10} />

				<SkeletonLoader width='100%' height={50} />

				<View className='flex-row items-center gap-2'>
					<SkeletonLoader width={40} height={40} radius={12} />

					<View className='gap-0.5'>
						<SkeletonLoader width={100} height={10} />
						<SkeletonLoader width={80} height={10} />
					</View>
				</View>
			</SkeletonLoaderGroup>
		</View>
	)
}