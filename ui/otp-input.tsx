import { IS_IOS } from '@/constants/platform'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { Platform, StyleSheet, Text } from 'react-native'
import {
	CodeField,
	Cursor,
	useBlurOnFulfill,
	useClearByFocusCell,
} from 'react-native-confirmation-code-field'
import { ErrorMessage } from './error-message'
import { View } from './lean-view'

const CELL_COUNT = 4

interface OtpInputProps<T extends FieldValues> {
	name: Path<T>
	control: Control<T>
}

export const OTPInput = <T extends FieldValues>({
	control,
	name,
}: OtpInputProps<T>) => {
	const {
		field: { value, onChange },
		fieldState: { error },
	} = useController({
		control,
		name,
	})
	const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT })
	const [props, getCellOnLayoutHandler] = useClearByFocusCell({
		value,
		setValue: onChange,
	})

	return (
		<View className=' gap-1.5'>
			<View className='flex-row'>
				{/* @ts-expect-error */}
				<CodeField
					ref={ref}
					{...props}
					value={value}
					onChangeText={onChange}
					cellCount={CELL_COUNT}
					rootStyle={styles.root}
					keyboardType='number-pad'
					textContentType='oneTimeCode'
					autoComplete={Platform.select({
						android: 'sms-otp',
						default: 'one-time-code',
					})}
					testID='my-code-input'
					renderCell={({ index, symbol, isFocused }) => (
						<Text
							key={index}
							className={`px-8 py-5 rounded-md text-center font-geist-bold text-primary-300 border text-lg items-center justify-center ${
								isFocused
									? 'border-primary-300 bg-primary-50'
									: error
									? 'bg-error/10 border-error'
									: 'border-primary-50 bg-primary-50'
							}`}
							style={{
								...(IS_IOS && {
									boxShadow: isFocused
										? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
										: '',
								}),
							}}
							onLayout={getCellOnLayoutHandler(index)}>
							{symbol || (isFocused ? <Cursor /> : null)}
						</Text>
					)}
				/>
			</View>

			{error ? <ErrorMessage error={error.message} /> : null}
		</View>
	)
}

const styles = StyleSheet.create({
	root: {
		flexDirection: 'row',
		gap: 10,
	},
})