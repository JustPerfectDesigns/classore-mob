import { colors } from '@/theme/colors'
import {
	type Control,
	type FieldValues,
	type Path,
	useController,
} from 'react-hook-form'
import { Switch as RNSwitch } from 'react-native'

interface SwitchProps<T extends FieldValues> {
	name: Path<T>
	control: Control<T>
	disabled?: boolean
}

export const Switch = <T extends FieldValues>({
	name,
	control,
	disabled,
}: SwitchProps<T>) => {
	const {
		fieldState: { error },
		field: { value, onChange, ref },
	} = useController({
		name,
		control,
	})

	return (
		<RNSwitch
			trackColor={{
				false: 'rgba(120, 120, 128, 0.16)',
				true: colors.primary[300],
			}}
			thumbColor='white'
			ios_backgroundColor='rgba(120, 120, 128, 0.16)'
			onValueChange={onChange}
			value={value}
			disabled={disabled}
			style={{ transform: [{ scaleX: 0.7 }, { scaleY: 0.7 }] }}
			// className='size-4'
		/>
	)
}