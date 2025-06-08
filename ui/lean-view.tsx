import { cssInterop } from 'nativewind'
import { type ComponentType, createElement, forwardRef } from 'react'
import type { View, ViewProps } from 'react-native'

const LeanView = forwardRef<React.ElementRef<typeof View>, ViewProps>(
	(props, ref) => {
		return createElement('RCTView', { ...props, ref })
	}
) as ComponentType<ViewProps>

LeanView.displayName = 'RCTView'

cssInterop(LeanView, {
	className: {
		target: 'style',
	},
})

export { LeanView as View, type ViewProps }
