import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'
import { twMerge } from 'tailwind-merge'

type ExamSkeletonProps = {
	className?: string
}

export const BundleSkeleton = ({ className }: ExamSkeletonProps) => {
	return (
		<View
			className={twMerge('p-3.5 rounded-xl w-[335] gap-4 bg-white', className)}>
			<SkeletonLoaderGroup show={true}>
				<SkeletonLoader width='100%' height={208} />

				<View className='flex-row items-center justify-between gap-2'>
					<SkeletonLoader width={120} height={10} />
					<SkeletonLoader width={100} height={10} />
				</View>

				<View className='border-t border-t-soft-200 pt-4 flex-row items-center justify-between'>
					<View className='flex-row items-center gap-3'>
						<SkeletonLoader width={60} height={10} />
						<SkeletonLoader width={60} height={10} />
					</View>
					<SkeletonLoader width={100} height={10} />
				</View>
			</SkeletonLoaderGroup>
		</View>
	)
}