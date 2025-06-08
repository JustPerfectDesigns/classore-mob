import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { QuizAlertSheet } from './sheets/quiz-alert'
import { TakeQuizSheet } from './sheets/take-quiz'

type CourseActionsProps = {
	isQuizPassed: boolean
	currentModuleProgress: number
	onNext: () => void
	currentChapterId: string
	currentModuleId: string
	hasNextModule: boolean
	setIsModalOpen: React.Dispatch<React.SetStateAction<boolean>>
}

export const CourseActions = ({
	isQuizPassed,
	currentModuleProgress,
	onNext,
	currentChapterId,
	currentModuleId,
	hasNextModule,
	setIsModalOpen,
}: CourseActionsProps) => {
	const takeQuizRef = React.useRef<BottomSheetModal>(null)
	const quizAlertRef = React.useRef<BottomSheetModal>(null)
	// console.log('hasNextModule', hasNextModule)

	const handleOpenTakeQuiz = () => {
		// if (isQuizPassed) {
		// 	toast.error('You have passed the quiz. Please proceed to the next lesson')
		// 	return
		// }
		setIsModalOpen(true)
		takeQuizRef.current?.present()
	}

	const goToNextLesson = () => {
		if (isQuizPassed && currentModuleProgress >= 50) {
			onNext()
		} else {
			setIsModalOpen(true)
			quizAlertRef.current?.present()
		}
	}

	return (
		<>
			<View className='bg-white px-4 py-6 pb-safe-offset-1 flex-row items-center gap-4 justify-center border-t border-t-soft-200'>
				<Button
					onPress={handleOpenTakeQuiz}
					disabled={currentModuleProgress < 50}
					variant='ghost'
					className='flex-1'
					textClassName='font-geist-medium'>
					Take Quiz
				</Button>
				<Button
					onPress={goToNextLesson}
					disabled={currentModuleProgress < 50 || !isQuizPassed}
					className='flex-1'>
					{hasNextModule ? 'Go to Next Module' : 'Go to Next Chapter'}
				</Button>
			</View>

			<TakeQuizSheet
				currentChapterId={currentChapterId}
				currentModuleId={currentModuleId}
				ref={takeQuizRef}
			/>
			<QuizAlertSheet ref={quizAlertRef} />
		</>
	)
}
