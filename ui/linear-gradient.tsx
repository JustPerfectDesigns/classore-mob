import { fromCSS } from '@bacons/css-to-expo-linear-gradient'
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient'
import { cssInterop } from 'nativewind'
import type { ViewProps } from 'react-native'

interface LinearGradientProps extends ViewProps {
	cssGradient: string
}

const LinearGradient = ({ cssGradient, ...props }: LinearGradientProps) => {
	// @ts-expect-error
	return <ExpoLinearGradient {...fromCSS(cssGradient)} {...props} />
}

cssInterop(LinearGradient, {
	className: {
		target: 'style',
	},
})

export { LinearGradient, type LinearGradientProps }
