import { IS_IOS } from '@/constants/platform'
import { colors } from '@/theme/colors'
import type { AnsweredQuestionProps } from '@/types'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { TextInput } from 'react-native'

type ShortAnswerQuestionTypeProps = {
	answered: AnsweredQuestionProps[]
	selectAnswer: (answer: string, input_content?: string) => void
	questionId: string
}

export const ShortAnswerQuestionType = ({
	answered,
	selectAnswer,
	questionId,
}: ShortAnswerQuestionTypeProps) => {
	const [focused, setFocused] = React.useState(false)
	const answer = answered.find(answer => answer.questionId === questionId)

	return (
		<View className='gap-3'>
			<Text variant='medium' className='text-sm text-sub'>
				Type your answer in the field below
			</Text>

			<TextInput
				onChangeText={text => selectAnswer('', text)}
				value={answer?.input_content}
				onFocus={() => setFocused(true)}
				onBlur={() => setFocused(false)}
				multiline
				numberOfLines={4}
				underlineColorAndroid='transparent'
				className={`text-base android:align-top min-h-32 font-geist-medium w-full rounded-lg border px-4 py-3.5 ios:leading-snug placeholder:text-neutral-300 focus:border-primary-300 ${focused ? 'bg-primary-50 border-primary-300' : 'border-soft-200 bg-white'}`}
				style={{
					// hopefully react native fix the issue on android input regarding box shadow
					...(IS_IOS && {
						boxShadow: focused
							? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
							: '',
					}),
				}}
				cursorColor={colors.primary[300]}
				autoCapitalize='none'
				autoCorrect={false}
			/>
		</View>
	)
}
