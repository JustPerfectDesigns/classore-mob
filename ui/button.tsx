import * as React from 'react'
import {
	Pressable,
	type PressableProps,
	StyleSheet,
	type View,
} from 'react-native'
import { tv } from 'tailwind-variants'
import { Text } from './typography'

// box-shadow: ;

const button = tv({
	base: 'flex-row items-center px-4 py-3 gap-2 justify-center rounded-lg',
	variants: {
		variant: {
			default:
				'bg-primary-300 active:opacity-90 disabled:opacity-30 disabled:pointer-events-none',
			ghost: 'bg-primary-100 disabled:opacity-50 disabled:pointer-events-none',
			outline: 'border border-soft-200 bg-white',
			link: 'bg-transparent p-0',
		},
	},
	defaultVariants: {
		variant: 'default',
	},
})

const text = tv({
	base: 'text-base text-center font-geist-bold',
	variants: {
		variant: {
			default: 'text-white',
			ghost: 'text-primary-300',
			outline: 'text-sub font-geist-regular',
			link: 'text-secondary-300',
		},
	},
	defaultVariants: {
		variant: 'default',
	},
})

interface ButtonProps extends PressableProps {
	children: React.ReactNode
	variant?: keyof typeof button.variants.variant
	disabled?: boolean
	textClassName?: string
}

export const Button = React.forwardRef<View, ButtonProps>((props, ref) => {
	const { children, variant, className, textClassName, disabled, ...rest } = props

	return (
		<Pressable
			style={styles.button}
			disabled={disabled}
			className={button({ variant, className })}
			ref={ref}
			{...rest}>
			<Text className={text({ variant, className: textClassName })}>
				{children}
			</Text>
		</Pressable>
	)
})

const styles = StyleSheet.create({
	button: {
		boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.08)',
	},
})