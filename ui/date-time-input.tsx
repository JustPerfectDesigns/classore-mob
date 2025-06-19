import { IS_IOS } from '@/constants/platform'
import { colors } from '@/theme/colors'
import { TouchableOpacity as BottomSheetTouchableOpacity } from '@gorhom/bottom-sheet'
import { format } from 'date-fns/format'
import * as React from 'react'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { TextInput, type TextInputProps, TouchableOpacity } from 'react-native'
import DateTimePickerModal from 'react-native-modal-datetime-picker'
import { twMerge } from 'tailwind-merge'
import { BottomSheetInput } from './bottom-sheet'
import { ErrorMessage } from './error-message'
import { View } from './lean-view'
import { Text } from './typography'

interface DateTimeFieldProps<T extends FieldValues>
	extends Omit<
		TextInputProps,
		'style' | 'editable' | 'value' | 'onChangeText'
	> {
	name: Path<T>
	control: Control<T>
	label: string
	mode?: 'date' | 'time' | 'datetime'
	minDate?: Date
	maxDate?: Date
	sheetInput?: boolean
	className?: string
	containerClassName?: string
}

export const DateTimeInput = <T extends FieldValues>({
	name,
	control,
	label,
	mode = 'date',
	minDate,
	maxDate,
	sheetInput,
	className,
	containerClassName,
	...props
}: DateTimeFieldProps<T>) => {
	const [isDatePickerVisible, setDatePickerVisibility] = React.useState(false)
	const {
		fieldState: { error },
		field: { value, onChange, ref },
	} = useController({
		name,
		control,
	})

	const showDatePicker = () => {
		setDatePickerVisibility(true)
	}

	const hideDatePicker = () => {
		setDatePickerVisibility(false)
	}

	const handleConfirm = (date: Date) => {
		hideDatePicker()
		const formatted = new Date(date).toISOString()
		onChange(formatted)
	}

	const Component = sheetInput ? BottomSheetInput : TextInput
	const Button = sheetInput ? BottomSheetTouchableOpacity : TouchableOpacity

	return (
		<>
			<View className={twMerge('w-full gap-1.5', containerClassName)}>
				<Text className='text-base text-soft'>{label}</Text>

				<Button activeOpacity={1} onPress={showDatePicker}>
					<Component
						onChangeText={onChange}
						value={value ? format(value, 'do MMMM yyyy') : ''}
						ref={ref}
						underlineColorAndroid='transparent'
						className={twMerge(
							`text-base font-geist-medium w-full rounded-lg border px-4 py-3.5 ios:leading-snug placeholder:text-neutral-300 ${error ? 'bg-error/5 border-error' : 'bg-white border-soft-200'}`,
							className
						)}
						cursorColor={colors.primary[300]}
						accessibilityLabelledBy={label}
						autoCapitalize='none'
						autoCorrect={false}
						editable={false}
						{...(IS_IOS && { onPress: showDatePicker })}
						{...props}
					/>
				</Button>

				{error ? <ErrorMessage error={error.message} /> : null}
			</View>

			<DateTimePickerModal
				display='inline'
				date={value ? new Date(value) : new Date()}
				isVisible={isDatePickerVisible}
				mode={mode}
				onConfirm={handleConfirm}
				onCancel={hideDatePicker}
				minimumDate={minDate}
				testID='datePicker'
				maximumDate={maxDate}
				// @ts-expect-error
				positiveButton={{ label: 'Confirm', textColor: colors.primary[500] }}
				negativeButton={{ label: 'Cancel', textColor: colors.error }}
			/>
		</>
	)
}
