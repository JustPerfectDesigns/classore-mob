import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'

export const ReferralSkeleton = () => {
	return (
		<View className='p-4 rounded-xl gap-5 bg-white'>
			<SkeletonLoaderGroup show={true}>
				<View className='flex-row items-center gap-3'>
					<SkeletonLoader radius={6} width={40} height={40} />

					<View>
						<SkeletonLoader width={150} height={10} />
						<SkeletonLoader width={80} height={10} />
					</View>
				</View>

				<SkeletonLoader width={60} height={10} />
			</SkeletonLoaderGroup>
		</View>
	)
}
