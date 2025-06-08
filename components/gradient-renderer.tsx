import { type ExpoGradientProps, cssToExpoGradient } from '@/lib/string'
import { LinearGradient } from 'expo-linear-gradient'
import { cssInterop } from 'nativewind'
import React, { type JSX, type ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'
import { twMerge } from 'tailwind-merge'

// Enable NativeWind for LinearGradient using cssInterop
cssInterop(LinearGradient, {
	className: {
		target: 'style',
	},
})

type GradientRendererProps = {
	cssGradients: string[]
	children?: ReactNode
	className?: string
	style?: StyleProp<ViewStyle>
}

export const GradientRenderer = ({
	cssGradients,
	children,
	className,
	style,
}: GradientRendererProps) => {
	const expoGradients = cssToExpoGradient(cssGradients)
	const lastGradientIndex = expoGradients.length - 1

	// Render nested gradients
	const renderGradient = (
		gradients: ExpoGradientProps[],
		index = 0
	): JSX.Element => {
		if (index >= gradients.length) {
			return <>{children}</>
		}

		const isLastGradient = index === lastGradientIndex

		return (
			<LinearGradient
				key={index}
				// @ts-expect-error
				colors={gradients[index].colors}
				// @ts-expect-error
				locations={gradients[index].locations}
				start={gradients[index].start}
				end={gradients[index].end}
				style={style}
				className={twMerge('flex-1', isLastGradient ? className : undefined)}>
				{renderGradient(gradients, index + 1)}
			</LinearGradient>
		)
	}

	return renderGradient(expoGradients)
}
