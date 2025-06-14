import {
	Image as ExpoImage,
	ImageBackground as ExpoImageBackground,
	type ImageProps as ExpoImageProps,
} from 'expo-image'
import { cssInterop } from 'nativewind'
import * as React from 'react'
import { twMerge } from 'tailwind-merge'
import { View } from './lean-view'
import { SkeletonLoader } from './skeleton-loader'

interface ImageProps extends ExpoImageProps {
	className?: string
	ref?: React.RefObject<ExpoImage> | undefined
	children?: React.ReactNode
}

const Image = ({ className, ref, ...props }: ImageProps) => {
	const [isLoading, setIsLoading] = React.useState(false)
	const [hasError, setHasError] = React.useState(false)

	const handleLoadStart = React.useCallback(() => {
		setIsLoading(true)
		setHasError(false)
	}, [])

	const handleLoad = React.useCallback(() => {
		setIsLoading(false)
		setHasError(false)
		// onLoad?.()
	}, [])

	const handleError = React.useCallback(() => {
		setIsLoading(false)
		setHasError(true)
		// onError?.()
	}, [])

	return (
		<View className='relative overflow-hidden bg-transparent'>
			<SkeletonLoader show={isLoading && !hasError}>
				<ExpoImage
					ref={ref}
					{...props}
					cachePolicy='memory-disk'
					onLoadStart={handleLoadStart}
					onLoadEnd={handleLoad}
					onLoad={handleLoad}
					onError={handleError}
					className={twMerge(
						`absolute inset-0 ${isLoading ? 'opacity-0' : 'opacity-100'}`,
						className
					)}
				/>
			</SkeletonLoader>
		</View>
	)
}

cssInterop(Image, {
	className: {
		target: 'style',
	},
})

const ImageBackground = ({ className, children, ...props }: ImageProps) => {
	return (
		<ExpoImageBackground className={twMerge(className)} {...props}>
			{children}
		</ExpoImageBackground>
	)
}

cssInterop(ImageBackground, {
	className: {
		target: 'style',
	},
})

const IconImage = ({ ref, ...props }: ImageProps) => (
	<ExpoImage ref={ref} cachePolicy='memory-disk' {...props} />
)

cssInterop(IconImage, {
	className: {
		target: 'style',
	},
})

export { IconImage, Image, ImageBackground, type ImageProps }

