import type { SubmitQuizResp } from '@/services/queries/student'
import { colors } from '@/theme/colors'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Text as RNText } from 'react-native'
import { toast } from 'sonner-native'
import { Progress } from '../progress'

const SNAP_POINT = ['57%']

type QuizResultSheetProps = {
	currentChapter: string
	hasNextChapter: boolean
	hasNextModule: boolean
	nextChapterId: string
	nextModuleId: string
	onNext: () => void
	result: SubmitQuizResp | null
	resetQuiz: () => void
	setIsPreventRemove: React.Dispatch<React.SetStateAction<boolean>>
	module_id: string
}

export const QuizResultSheet = React.forwardRef<BottomSheetModal, QuizResultSheetProps>((props, ref) => {
	const {
		hasNextChapter,
		hasNextModule,
		nextChapterId,
		nextModuleId,
		onNext,
		resetQuiz,
		result,
		setIsPreventRemove,
		module_id,
	} = props
	// const router = useRouter()
	const { id: course_id } = useLocalSearchParams()

	if (!result) {
		return null
	}

	const attempts_percentage =
		((result.attempts_limit - result.attempts_left) / (result.attempts_limit ?? 3)) * 100

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const goToNextLesson = React.useCallback(() => {
		setIsPreventRemove(false)
		resetQuiz()
		if (hasNextModule) {
			onNext()
			router.replace({
				pathname: '/dashboard/my-courses/course/[id]',
				params: {
					id: String(course_id),
					moduleId: nextModuleId,
				},
			})
		} else if (!hasNextModule && hasNextChapter) {
			onNext()
			router.replace({
				pathname: '/dashboard/my-courses/course/[id]',
				params: {
					id: String(nextChapterId),
				},
			})
		} else {
			toast.success('You have completed all the lessons in this course')
		}
	}, [course_id, hasNextChapter, hasNextModule, nextChapterId, nextModuleId])

	const retakeQuiz = () => {
		resetQuiz()
		setTimeout(() => {
			// @ts-expect-error
			ref.current?.dismiss()
		}, 500)
	}

	const onRetakeLesson = () => {
		setIsPreventRemove(false)
		// @ts-expect-error
		ref.current?.dismiss()
		resetQuiz()
		router.back()
	}

	return (
		<BottomSheet
			variant={result.is_passed ? 'success' : 'destructive'}
			snapPoints={SNAP_POINT}
			ref={ref}
			stackBehavior='replace'
			className='gap-3'>
			<View className='w-5/6 gap-1'>
				<Text variant='bold' className='text-xl capitalize text-surface'>
					{result.module_name} Quiz Result
				</Text>
				<Text className='text-sm text-soft'> See your performance</Text>
			</View>

			<View className='p-4 mt-2 flex-row items-center justify-between gap-4 rounded-lg border border-soft-200 bg-white py-6 px-4'>
				<Progress
					title='Quiz Score'
					label={`${String(result.score ?? '0')}%`}
					value={result.score}
				/>
				<View className='h-12 w-[1] bg-soft-200' />
				<Progress
					title='Attempts'
					label={`${result.attempts_limit - result.attempts_left}/${
						result.attempts_limit ?? 3
					}`}
					value={attempts_percentage}
					color={colors.secondary[300]}
					svgFill={colors.secondary[50]}
				/>
			</View>

			<View className='flex-row items-center p-4 border bg-white border-soft-200 gap-2 rounded-lg'>
				<IconImage
					source={require('@/assets/icons/message-line.svg')}
					className='size-6'
					tintColor='#868C98'
				/>
				<RNText className='text-sm flex-1 font-geist-medium text-soft'>
					Remarks -{' '}
					{result.is_passed ? (
						<>
							Congratulations! You{' '}
							<RNText className='font-bold text-[#319F43]'>Passed</RNText> the Quiz.
						</>
					) : (
						<>
							You <RNText className='font-bold text-[#E33629]'>failed</RNText> the
							Quiz. Score 70% or higher to pass.
						</>
					)}
				</RNText>
			</View>

			<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
				{result.is_passed ? (
					<>
						<Button onPress={retakeQuiz} variant='outline' className='flex-1'>
							Retake Quiz
						</Button>
						<Button className='flex-1' onPress={goToNextLesson}>
							{hasNextModule ? 'Go to Next Module' : 'Go to Next Chapter'}
						</Button>
					</>
				) : (
					<>
						<Button onPress={onRetakeLesson} variant='outline' className='flex-1'>
							Retake lesson
						</Button>
						<Button className='flex-1' onPress={retakeQuiz}>
							Retake Quiz
						</Button>
					</>
				)}
			</View>
		</BottomSheet>
	)
})
