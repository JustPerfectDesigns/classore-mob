import { SelectSheet } from '@/components/sheets/select'
import { IS_IOS } from '@/constants/platform'
import { colors } from '@/theme/colors'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { TextInput, type TextInputProps, TouchableWithoutFeedback } from 'react-native'
import { twMerge } from 'tailwind-merge'
import { BottomSheetInput } from './bottom-sheet'
import { ErrorMessage } from './error-message'
import { IconImage } from './image'
import { View } from './lean-view'
import { Text } from './typography'

// const options = [
// 	{
// 		value: 'options 1',
// 		label: 'Option 1',
// 	},
// 	{
// 		value: 'options 2',
// 		label: 'Option 2',
// 	},
// 	{
// 		value: 'options 3',
// 		label: 'Option 3',
// 	},
// ]

interface SelectProps<T extends FieldValues>
	extends Omit<TextInputProps, 'ref' | 'onValueChange' | 'onChange' | 'value'> {
	label: string
	name: Path<T>
	control: Control<T>
	sheetInput?: boolean
	disabled?: boolean
	className?: string
	sheetLabel?: string
	options: { label: string; value: string }[]
}

export const Select = <T extends FieldValues>({
	label,
	sheetInput,
	name,
	control,
	className,
	disabled,
	options,
	sheetLabel,
	...props
}: SelectProps<T>) => {
	const [focused, setFocused] = React.useState(false)
	const sheetRef = React.useRef<BottomSheetModal>(null)

	const {
		fieldState: { error },
		field: { value, onChange, ref },
	} = useController({
		name,
		control,
	})

	const onPress = () => {
		if (disabled) return
		sheetRef.current?.present()
	}

	const Component = sheetInput ? BottomSheetInput : TextInput

	return (
		<View className=' w-full gap-1.5'>
			<Text className='text-base text-soft'>{label}</Text>

			<TouchableWithoutFeedback onPress={onPress}>
				<View>
					<Component
						onChangeText={onChange}
						value={value}
						onPress={onPress}
						onFocus={() => setFocused(true)}
						onBlur={() => setFocused(false)}
						ref={ref}
						underlineColorAndroid='transparent'
						className={twMerge(
							`text-base capitalize font-geist-medium w-full rounded-lg border px-4 py-3.5 ios:leading-snug placeholder:text-neutral-300 ${
								focused
									? 'border-primary-300 bg-white'
									: error
									? 'bg-error/5 border-error'
									: 'bg-white border-soft-200'
							}`,
							className
						)}
						style={{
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
						editable={false}
						{...props}
					/>

					<View className='z-50 absolute right-4 h-full justify-center items-center'>
						<IconImage
							source={require('@/assets/icons/chevron-down.svg')}
							tintColor={colors.sub}
							className='size-3'
						/>
					</View>
				</View>
			</TouchableWithoutFeedback>

			{error ? <ErrorMessage error={error.message} /> : null}

			<SelectSheet
				ref={sheetRef}
				options={options}
				label={sheetLabel ?? 'Select Value'}
				value={value}
				stackBehavior='switch'
				onSelect={value => {
					onChange(value)
					sheetRef.current?.close()
				}}
			/>
		</View>
	)
}
