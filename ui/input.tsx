import Eye from '@/assets/icons/eye'
import EyeClosed from '@/assets/icons/eye-closed'
import { IS_IOS } from '@/constants/platform'
import { colors } from '@/theme/colors'
import * as React from 'react'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { Pressable, TextInput, type TextInputProps } from 'react-native'
import { twMerge } from 'tailwind-merge'
import { BottomSheetInput } from './bottom-sheet'
import { ErrorMessage } from './error-message'
import { View } from './lean-view'
import { Text } from './typography'

type NewTextInputProps = Omit<
	TextInputProps,
	| 'style'
	| 'placeholderClassName'
	| 'editable'
	| 'value'
	| 'onChangeText'
	| 'placeholderTextColor'
>
interface InputProps<T extends FieldValues> extends NewTextInputProps {
	label?: string
	name: Path<T>
	control: Control<T>
	// Component to add to the far side of label: for lack of better name
	leftLabel?: React.ReactNode
	type?: 'text' | 'password'
	disabled?: boolean
	sheetInput?: boolean
	className?: string
	containerClassName?: string
}

export const Input = <T extends FieldValues>({
	label,
	control,
	name,
	type = 'text',
	disabled,
	sheetInput,
	className,
	containerClassName,
	leftLabel,
	...props
}: InputProps<T>) => {
	const Component = sheetInput ? BottomSheetInput : TextInput

	const [focused, setFocused] = React.useState(false)
	const [togglePassword, setTogglePassword] = React.useState(false)
	const {
		fieldState: { error },
		field: { value, onChange, ref },
	} = useController({
		name,
		control,
	})

	const isPasswordInput = type === 'password'

	return (
		<View className={twMerge('w-full gap-1.5', containerClassName)}>
			{label ? (
				<View className='flex-row items-center justify-between gap-2'>
					<Text className='text-base text-soft'>{label}</Text>

					{leftLabel ? leftLabel : null}
				</View>
			) : null}

			<View className='relative'>
				<Component
					onChangeText={onChange}
					value={value}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
					ref={ref}
					underlineColorAndroid='transparent'
					className={twMerge(
						`text-base font-geist-medium w-full text-surface rounded-lg border px-4 py-3.5 ios:leading-snug  focus:border-primary-300 focus:android:border-2 ${disabled ? 'bg-weak border-weak' : error ? 'bg-error/5 border-error' : 'bg-white border-soft-200'}`,
						className
					)}
					style={{
						// hopefully react native fix the issue on android input regarding box shadow
						...(IS_IOS && {
							boxShadow: focused
								? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
								: '',
						}),
					}}
					cursorColor={colors.primary[300]}
					accessibilityLabelledBy={label}
					autoCapitalize='none'
					autoCorrect={false}
					editable={!disabled}
					{...(isPasswordInput && { secureTextEntry: !togglePassword })}
					{...props}
				/>

				{isPasswordInput && (
					<Pressable
						className='z-50 absolute right-4 h-full justify-center items-center'
						onPress={() => setTogglePassword(!togglePassword)}>
						{togglePassword ? <EyeClosed /> : <Eye />}
					</Pressable>
				)}
			</View>

			{error ? <ErrorMessage error={error.message} /> : null}
		</View>
	)
}
