import Check from '@/assets/icons/check'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { Pressable } from 'react-native'
import { ErrorMessage } from './error-message'
import { View } from './lean-view'
import { Text } from './typography'

type CheckboxProps<T extends FieldValues> = {
	label: string
	name: Path<T>
	control: Control<T>
}

export const Checkbox = <T extends FieldValues>({
	label,
	control,
	name,
}: CheckboxProps<T>) => {
	const {
		fieldState: { error },
		field: { value, onChange, ref },
	} = useController({
		name,
		control,
	})

	return (
		<Pressable className='gap-1' onPress={() => onChange(!value)}>
			<View
				className='flex-row items-center gap-2'
				accessibilityRole='checkbox'
				aria-checked={value}>
				<View
					className={`size-[18] items-center justify-center border rounded-md ${value ? 'bg-primary-300 border-primary-300' : error ? 'bg-error/5 border-error' : 'bg-white border-soft-200'}`}>
					{value && <Check fill='#fff' />}
				</View>

				<Text className='text-sm text-sub'>{label}</Text>
			</View>

			{error ? <ErrorMessage error={error.message} /> : null}
		</Pressable>
	)
}
