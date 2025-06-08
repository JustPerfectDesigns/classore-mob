import { View } from '@/ui/lean-view'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'
import { twMerge } from 'tailwind-merge'

type Props = {
	className?: string
}

export const CourseSkeleton = ({ className }: Props) => {
	return (
		<View
			className={twMerge('p-3.5 rounded-xl w-[335] gap-4 bg-white', className)}>
			<SkeletonLoaderGroup show={true}>
				<SkeletonLoader width='100%' height={208} />

				<View className='gap-4 pb-1'>
					<View className='gap-1'>
						<SkeletonLoader width={150} height={10} />
						<SkeletonLoader width='100%' height={10} />
					</View>

					<View className='border-t justify-between border-t-soft-200 pt-4 flex-row items-center gap-3.5'>
						<View className='flex-row items-center gap-2'>
							<SkeletonLoader width={80} height={10} />
							<SkeletonLoader width={80} height={10} />
						</View>

						<SkeletonLoader width={60} height={10} />
					</View>
				</View>
			</SkeletonLoaderGroup>
		</View>
	)
}
