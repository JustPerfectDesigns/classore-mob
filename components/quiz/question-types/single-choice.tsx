import { IS_IOS } from '@/constants/platform'
import type { QuizResp } from '@/services/queries/student'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { Pressable } from 'react-native'

type SingleChoiceQuestionTypeProps = {
	options: QuizResp['data'][number]['options'][number][]
	selectAnswer: (answer: string) => void
	isAnswer: (answer: string) => boolean
}

export const SingleChoiceQuestionType = ({
	options,
	selectAnswer,
	isAnswer,
}: SingleChoiceQuestionTypeProps) => {
	return (
		<View className='gap-3'>
			<Text variant='medium' className='text-sm text-sub'>
				Select only one answer
			</Text>

			{options.map(option => {
				const checked = isAnswer(option.id)

				return (
					<Pressable
						key={option.id}
						onPress={() => selectAnswer(option.id)}
						accessibilityRole='checkbox'
						className={`flex-row gap-1 relative items-center justify-between border rounded-lg p-4 ${checked ? 'bg-primary-50 border-primary-300' : 'border-soft-200 bg-white'}`}
						style={{
							...(IS_IOS && {
								boxShadow: checked
									? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
									: '',
							}),
						}}>
						<Text variant='medium' className='text-surface text-sm'>
							({String.fromCharCode(97 + options.indexOf(option))}){'  '}
							{option.content}
						</Text>

						<View
							className={`size-5 rounded-full border-2 items-center justify-center ${checked ? 'border-primary-300' : 'border-soft'}`}>
							<View
								className={`size-2.5 rounded-full ${checked ? 'bg-primary-300' : 'bg-transparent'}`}
							/>
						</View>
					</Pressable>
				)
			})}
		</View>
	)
}
