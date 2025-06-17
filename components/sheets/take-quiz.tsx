import { useGetChapterQuery } from '@/services/queries/student'
import { colors } from '@/theme/colors'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import {
	type BottomSheetModal,
	useBottomSheetModal,
} from '@gorhom/bottom-sheet'
import { useLocalSearchParams, useRouter } from 'expo-router'
import * as React from 'react'
import { Progress } from '../progress'

const SNAP_POINT = ['80%']

type TakeQuizSheetProps = {
	currentChapterId: string
	currentModuleId: string
}

export const TakeQuizSheet = React.forwardRef<
	BottomSheetModal,
	TakeQuizSheetProps
>((props, ref) => {
	const { dismiss } = useBottomSheetModal()
	const { currentChapterId, currentModuleId } = props
	const router = useRouter()
	const { id: course_id } = useLocalSearchParams()

	const { data: chapter } = useGetChapterQuery({
		chapter_id: currentChapterId,
	})

	const lesson = chapter?.modules.find(module => module.id === currentModuleId)

	const lastQuizAttempt = React.useMemo(() => {
		return lesson?.quizes?.[lesson.quizes.length - 1]
	}, [lesson?.quizes])

	const attempts_percentage = React.useMemo(() => {
		if (!lesson) return 0
		return (
			((lesson.quiz_attempts_limit - lesson.quiz_attempts_left) /
				(lesson.quiz_attempts_limit ?? 3)) *
			100
		)
	}, [lesson])

	if (!chapter || !lesson) {
		return null
	}

	return (
		<BottomSheet snapPoints={SNAP_POINT} ref={ref} stackBehavior='replace' className='gap-3'>
			<View className='w-5/6 gap-1'>
				<Text variant='bold' className='text-xl capitalize text-surface'>
					{chapter?.name} Quiz
				</Text>
				<Text className='text-sm text-soft'>Ready to take your quiz?</Text>
			</View>

			<View className='p-4 mt-2 flex-row items-center justify-between gap-4 rounded-lg border border-soft-200 bg-white py-6 px-4'>
				<Progress
					title='Previous Score'
					label={`${String(lastQuizAttempt?.score ?? '0')}%`}
					value={lastQuizAttempt?.score}
				/>
				<View className='h-12 w-[1] bg-soft-200' />
				<Progress
					title='Attempts'
					label={`${lesson.quiz_attempts_limit - lesson.quiz_attempts_left}/${
						lesson.quiz_attempts_limit ?? 3
					}`}
					value={attempts_percentage}
					color={colors.secondary[300]}
					svgFill={colors.secondary[50]}
				/>
			</View>

			<View className='p-4 border bg-white border-soft-200 gap-2 rounded-lg'>
				<View className='flex-row items-center gap-2'>
					<IconImage
						source={require('@/assets/icons/message-line.svg')}
						className='size-6'
						tintColor='#868C98'
					/>
					<Text variant='medium' className='text-xs flex-1 text-soft'>
						Remarks
					</Text>
				</View>

				{lastQuizAttempt?.score !== 0 &&
				Number(lastQuizAttempt?.score) < chapter.bench_mark ? (
					<Text className='text-xs pl-10 text-soft'>
						{'\u2022'} You need to score above {chapter.bench_mark}% to qualify for next
						chapter
					</Text>
				) : null}
				{chapter.current_chapter_progress_percentage < 50 ? (
					<Text className='text-xs pl-10 text-soft'>
						{'\u2022'} You must watch at least 50% of the video to unlock the current
						quiz
					</Text>
				) : null}

				{lesson.quiz_attempts_left <= 0 ? (
					<Text className='text-xs pl-10 text-soft'>
						{'\u2022'} You have reached the maximum number of quiz attempts for this
						chapter. Please try again after {chapter.attempt_reset} hour
						{chapter.attempt_reset > 1 ? 's' : ''}
					</Text>
				) : null}
			</View>

			{/* Instructions */}
			<View className='p-4 rounded-lg bg-weak gap-3'>
				<Text variant='medium' className='text-sm text-sub'>
					Instructions
				</Text>

				<View className='pl-4'>
					<View className='flex-row items-center gap-2'>
						<Text className='text-soft'>{'\u2022'}</Text>
						<Text className='text-soft text-xs'>
							Attempts: You have {lesson.quiz_attempts_limit} attempts for every{' '}
							{chapter.attempt_reset} hours.
						</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<Text className='text-soft'>{'\u2022'}</Text>
						<Text className='text-soft text-xs'>
							Passing Score: Score {chapter.bench_mark}% or higher to unlock the next
							chapter.
						</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<Text className='text-soft'>{'\u2022'}</Text>
						<Text className='text-soft text-xs'>
							Time Limit: Complete the quiz within{' '}
							{chapter?.timer_hour ? `${chapter.timer_hour}hr` : ''}{' '}
							{chapter?.timer_minute}min.
						</Text>
					</View>
					{/* <View className='flex-row items-center gap-2'>
							<Text className='text-soft'>{'\u2022'}</Text>
							<Text className='text-soft text-xs'>
								Exiting or refreshing the page will count as an attempt.
							</Text>
						</View> */}
				</View>
			</View>

			<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
				<Button onPress={() => dismiss()} variant='outline' className='flex-1'>
					Cancel
				</Button>
				<Button
					className='flex-1'
					disabled={lesson.quiz_attempts_left <= 0 || lesson.is_passed}
					onPress={() => {
						dismiss()
						router.navigate({
							pathname: '/dashboard/my-courses/course/[id]/quiz',
							params: {
								id: String(course_id),
								chapter_id: currentChapterId,
								module_id: currentModuleId,
							},
						})
					}}>
					Start Quiz
				</Button>
			</View>
		</BottomSheet>
	)
})
