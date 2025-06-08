import { Skeleton as MotiSkeleton } from 'moti/skeleton'
import type React from 'react'

type SkeletonGroupProps = React.ComponentPropsWithoutRef<
	typeof MotiSkeleton.Group
>
type SkeletonLoaderProps = React.ComponentPropsWithoutRef<typeof MotiSkeleton>
const SkeletonCommonProps = {
	colorMode: 'light',
	transition: {
		type: 'timing',
		duration: 1000,
	},
} as const

const SkeletonLoaderGroup = (props: SkeletonGroupProps) => {
	return <MotiSkeleton.Group {...props} />
}

const SkeletonLoader = (props: SkeletonLoaderProps) => {
	return (
		<MotiSkeleton
			colors={['#F6F8FA', '#CDD0D5', '#E2E4E9']}
			{...SkeletonCommonProps}
			{...props}
		/>
	)
}

export { SkeletonLoader, SkeletonLoaderGroup }

