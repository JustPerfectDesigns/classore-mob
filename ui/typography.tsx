import * as React from 'react'
import { tv } from 'tailwind-variants'
import { LeanText } from './lean-text'

const text = tv({
	base: 'text-base tracking-tight text-surface',
	variants: {
		variant: {
			regular: 'font-geist-regular',
			medium: 'font-geist-medium',
			semibold: 'font-geist-semibold',
			bold: 'font-geist-bold',
			extrabold: 'font-geist-extrabold',
		},
	},
	defaultVariants: {
		variant: 'regular',
	},
})

interface TextProps extends React.ComponentProps<typeof LeanText> {
	variant?: keyof typeof text.variants.variant
}


// eslint-disable-next-line react/display-name
export const Text = React.forwardRef<
	React.ElementRef<typeof LeanText>,
	TextProps
>(({ className, variant, children, ...props }, ref) => {
	return (
		<LeanText ref={ref} className={text({ className, variant })} {...props}>
			{children}
		</LeanText>
	)
})