import { cssInterop } from 'nativewind'
import { createElement, forwardRef } from 'react'
import type { TextProps } from 'react-native'

// add ref to type
const LeanText = forwardRef((props: TextProps, ref) => {
	return createElement('RCTText', { ...props, ref })
})

LeanText.displayName = 'RCTText'

cssInterop(LeanText, {
  className: {
    target: 'style',
  },
})

export { LeanText }
