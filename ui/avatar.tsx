import type { ImageErrorEventData, ImageLoadEventData } from 'expo-image'
import * as React from 'react'
import type { ImageSourcePropType, TextProps, ViewProps } from 'react-native'
import { twMerge } from 'tailwind-merge'
import { Image, type ImageProps } from './image'
import { View } from './lean-view'
import { Text } from './typography'

type AvatarState = 'loading' | 'error' | 'loaded'
type AvatarProps = Omit<ImageProps, 'className'> & {
	fallback: string
	className?: string
	fallbackClassName?: string
}

type RootContext = {
	status: AvatarState
	setStatus: (status: AvatarState) => void
}

const RootContext = React.createContext<RootContext | null>(null)
const Avatar = React.forwardRef<React.ComponentRef<typeof View>, ViewProps>(
	({ className, ...viewProps }, ref) => {
		const [status, setStatus] = React.useState<AvatarState>('error')

		return (
			<RootContext.Provider value={{ status, setStatus }}>
				<View
					className={twMerge(
						'size-10 rounded-full justify-center items-center bg-weak',
						className
					)}
					{...viewProps}
				/>
			</RootContext.Provider>
		)
	}
)

function useRootContext() {
	const context = React.useContext(RootContext)

	if (!context) {
		throw new Error(
			'Avatar compound components cannot be rendered outside the Avatar component'
		)
	}
	return context
}

const AvatarImage = ({ className, source, ...props }: ImageProps) => {
	const { status, setStatus } = useRootContext()

	React.useLayoutEffect(() => {
		// @ts-expect-error
		if (isValidSource(source)) {
			setStatus('loaded')
		}

		return () => setStatus('error')
	}, [source, setStatus])


	const onLoad = React.useCallback(
		(e: ImageLoadEventData) => {
			setStatus('loaded')
			props.onLoad?.(e)
		},
		[props.onLoad, setStatus]
	)

	const onError = React.useCallback(
		(e: ImageErrorEventData) => {
			setStatus('error')
			props.onError?.(e)
		},
		[props.onError, setStatus]
	)

	if (status === 'error') {
		return null
	}

	return (
		<Image
			source={source}
			onLoad={onLoad}
			onError={onError}
			contentFit='cover'
			contentPosition='center'
			cachePolicy='memory-disk'
			className={twMerge('w-full h-full rounded-full', className)}
			{...props}
		/>
	)
}

const AvatarFallback = ({ className, ...props }: TextProps) => {
	const { status } = useRootContext()

	if (status !== 'error') {
		return null
	}

	return (
		<Text
			role='img'
			className={twMerge(
				'text-xl uppercase text-center font-geist-bold text-sub',
				className
			)}
			{...props}
		/>
	)
}

function isValidSource(source?: ImageSourcePropType) {
	if (!source) {
		return false
	}
	// Using require() for the source returns a number
	if (typeof source === 'number') {
		return true
	}
	if (Array.isArray(source)) {
		return source.some(source => !!source.uri)
	}
	return !!source.uri
}

export { Avatar, AvatarFallback, AvatarImage }
