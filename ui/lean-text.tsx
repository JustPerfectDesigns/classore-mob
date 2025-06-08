import { cssInterop } from 'nativewind'
import { createElement } from 'react'
import type { Text } from 'react-native'

type LeanTextProps = React.ComponentPropsWithRef<typeof Text>

const LeanText = ({ ref, ...props }: LeanTextProps) => {
	return createElement('RCTText', { ...props, ref })
}

LeanText.displayName = 'RCTText'

cssInterop(LeanText, {
	className: {
		target: 'style',
	},
})

export { LeanText }
