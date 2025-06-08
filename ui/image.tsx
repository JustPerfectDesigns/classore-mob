import {
	Image as ExpoImage,
	ImageBackground as ExpoImageBackground,
	type ImageProps as ExpoImageProps,
} from 'expo-image'
import { cssInterop } from 'nativewind'
import * as React from 'react'

interface ImageProps extends ExpoImageProps {
	className?: string
}

const Image = React.forwardRef<React.ElementRef<typeof ExpoImage>, ImageProps>(
	(props, ref) => <ExpoImage ref={ref} {...props} />
)

cssInterop(Image, {
	className: {
		target: 'style',
	},
})

const ImageBackground = React.forwardRef<
	React.ComponentRef<typeof ExpoImageBackground>,
	React.ComponentPropsWithoutRef<typeof ExpoImageBackground>
	// @ts-expect-error
>((props, ref) => <ExpoImageBackground {...props} ref={ref} />)

cssInterop(ImageBackground, {
	className: {
		target: 'style',
	},
})

export { Image, ImageBackground, type ImageProps }
