import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'

const SNAP_POINT = ['33%']

type SubmitQuizSheetProps = {
	handleSubmission: () => void
	isSubmitting: boolean
	noOfQuestions: number
	noOfAnswered: number
}

export const SubmitQuizSheet = React.forwardRef<BottomSheetModal, SubmitQuizSheetProps>(
	(props, ref) => {
		const { handleSubmission, isSubmitting, noOfAnswered, noOfQuestions } = props
		const unansweredCount = noOfQuestions - noOfAnswered

		return (
			<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-4'>
				<Text variant='bold' className='text-xl w-5/6 text-surface'>
					Submit Quiz
				</Text>

				<View className='p-4 rounded-lg bg-weak'>
					{unansweredCount > 0 ? (
						<Text className='text-soft text-sm'>
							You have {unansweredCount} question
							{unansweredCount > 1 ? 's' : ''} unanswered. Are you sure you want to
							submit now?
						</Text>
					) : (
						<Text className='text-soft text-sm'>
							Are you sure you want to submit your quiz now? You will not be able to
							edit after submission.
						</Text>
					)}
				</View>

				<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
					<Button
						// @ts-ignore
						onPress={() => ref?.current?.dismiss()}
						variant='outline'
						className='flex-1'>
						Cancel
					</Button>
					<Button disabled={isSubmitting} className='flex-1' onPress={handleSubmission}>
						{isSubmitting ? <Spinner color='white' /> : 'Submit'}
					</Button>
				</View>
			</BottomSheet>
		)
	}
)
