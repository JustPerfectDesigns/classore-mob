import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'

export const MyCoursesSkeleton = () => {
	return (
		<View className='p-3.5 rounded-xl mr-4 flex-row items-center gap-6 bg-white'>
			<SkeletonLoaderGroup show={true}>
				<SkeletonLoader width={64} height={64} radius={8} />

				<View className='gap-2 flex-col'>
					<SkeletonLoader width={180} height={10} />
					<View className='flex-row items-center gap-20'>
						<SkeletonLoader width={80} height={10} />
						<SkeletonLoader width={50} height={10} />
					</View>
				</View>
			</SkeletonLoaderGroup>
		</View>
	)
}