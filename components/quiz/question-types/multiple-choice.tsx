import { IS_IOS } from '@/constants/platform'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { Pressable } from 'react-native'

const options = [
	'accounting',
	'business',
	'economics',
	'mathematics',
	'physics',
	'biology',
	'chemistry',
]

export const MultipleChoiceQuestionType = () => {
	const [value, setValue] = React.useState<Array<String>>([])

	const onCheck = (subject: string) => {
		setValue(
			value.includes(subject)
				? value.filter(s => s !== subject)
				: [...value, subject]
		)
	}

	return (
		<View className='gap-3'>
			<Text variant='medium' className='text-sm text-sub'>
				Select all that apply
			</Text>

			{options.map(option => {
				const checked = value.includes(option)

				return (
					<Pressable
						key={option}
						onPress={() => onCheck(option)}
						accessibilityRole='checkbox'
						aria-checked={value.includes(option)}
						className={`flex-row gap-1 items-center justify-between border rounded-lg p-4 ${
							checked
								? 'bg-primary-50 border-primary-300'
								: 'border-soft-200 bg-white'
						}`}
						style={{
							...(IS_IOS && {
								boxShadow: checked
									? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
									: '',
							}),
						}}>
						<Text variant='medium' className='text-surface capitalize text-sm'>
							(a) {option}
						</Text>

						<View
							className={`size-5 rounded border-2 items-center justify-center ${
								checked ? 'border-primary-300' : 'border-soft'
							}`}>
							<IconImage
								source={require('@/assets/icons/check-line.svg')}
								className='size-5'
								tintColor={checked ? colors.primary[300] : 'transparent'}
							/>
						</View>
					</Pressable>
				)
			})}
		</View>
	)
}
