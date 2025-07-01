import GridBg from '@/assets/illustrations/grid-bg'
import { EmptyScreen } from '@/components/empty-screen'
import { FullScreenLoader } from '@/components/fullscreen-loader'
import { GradientRenderer } from '@/components/gradient-renderer'
import { ShortAnswerQuestionType } from '@/components/quiz/question-types/short-answer'
import { SingleChoiceQuestionType } from '@/components/quiz/question-types/single-choice'
import { YesNoQuestionType } from '@/components/quiz/question-types/yes-no'
import { QuizTimer } from '@/components/quiz/quiz-timer'
import { QuitQuizSheet } from '@/components/sheets/quit-quiz'
import { QuizResultSheet } from '@/components/sheets/quiz-result'
import { SubmitQuizSheet } from '@/components/sheets/submit-quiz'
import { useCourse } from '@/hooks/use-course'
import { useQuizHandler } from '@/hooks/use-quiz-handler'
import { capitalize, numberToLetter } from '@/lib/string'
import {
	type SubmitQuizResp,
	useFetchQuizQuery,
	useGetChapterQuery,
	useGetCourseQuery,
	useSubmitQuizMutation,
} from '@/services/queries/student'
import type { ChapterModuleProps } from '@/services/queries/types'
import { queryClient } from '@/services/query-wrapper'
import { colors } from '@/theme/colors'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { usePreventRemove } from '@react-navigation/native'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { toast } from 'sonner-native'

type SearchParams = {
	id: string
	chapter_id: string
	module_id: string
}

const Quiz = () => {
	const [result, setResult] = React.useState<SubmitQuizResp | null>(null)
	const [isPreventRemove, setIsPreventRemove] = React.useState(true)
	const { id: course_id, chapter_id, module_id } = useLocalSearchParams<SearchParams>()

	const quitQuizRef = React.useRef<BottomSheetModal>(null)
	const submitQuizRef = React.useRef<BottomSheetModal>(null)
	const quizResultRef = React.useRef<BottomSheetModal>(null)

	const { data: course } = useGetCourseQuery({
		course_id: course_id || '',
	})

	const { data: chapter } = useGetChapterQuery({
		chapter_id: chapter_id || '',
	})

	const { data: questions, isPending: isQuestionsPending } = useFetchQuizQuery({
		module_id: module_id || '',
	})
	const { mutate, isPending: isSubmitting } = useSubmitQuizMutation()

	const lesson = chapter?.modules.find(module => module.id === module_id)
	const timerSeconds = chapter
		? (chapter?.timer_hour ?? 0) * 3600 + (chapter?.timer_minute ?? 0) * 60
		: 0

	const chapterId = React.useMemo(() => {
		if (!chapter) return ''
		return chapter.id
	}, [chapter])

	const modules = React.useMemo(() => {
		if (!course?.chapters) return []
		return course.chapters.reduce((acc, chapter) => {
			if (!chapter.modules?.length) return acc
			// biome-ignore lint/performance/noAccumulatingSpread: <explanation>
			return [...acc, ...chapter.modules]
		}, [] as ChapterModuleProps[])
	}, [course?.chapters])

	const nextChapterId = React.useMemo(() => {
		if (!course) return ''
		const currentIndex = course.chapters.findIndex(chapter => chapter.id === chapterId)
		if (currentIndex === course.chapters.length - 1) return ''
		return course.chapters[currentIndex + 1]?.id ?? ''
	}, [chapterId, course])

	const nextModuleId = React.useMemo(() => {
		if (!modules.length || !lesson) return ''
		const currentIndex = modules.findIndex(module => module.id === lesson.id)
		if (currentIndex === modules.length - 1) return ''
		return modules[currentIndex + 1]?.id ?? ''
	}, [modules, lesson])

	const {
		current,
		currentQuestion,
		handleNavigation,
		handleSubmission,
		isAnswer,
		isAnswered,
		selectAnswer,
		setCurrent,
		answered,
		resetQuiz,
		startTimer,
		time,
	} = useQuizHandler({
		seconds: timerSeconds,
		questions: questions?.data ?? [],
		onSubmit: answered => {
			const payload = {
				module: module_id || '',
				answers: answered.map(answer => ({
					question: answer.questionId,
					option: answer.selectedAnswer,
					input_content: answer.input_content,
				})),
			}
			mutate(payload, {
				onSuccess: data => {
					setResult(data.data)

					setTimeout(() => {
						quizResultRef.current?.present()
					}, 100)
					queryClient.invalidateQueries()
				},
				onError: error => {
					toast.error(error?.message)
				},
			})
		},
	})

	const { hasNextChapter, hasNextModule, onNext } = useCourse({
		chapterId: chapter?.id || '',
		chapters: course?.chapters || [],
		courseId: course_id || '',
		moduleId: module_id || '',
	})

	const questionCount = questions?.data.length || 0

	usePreventRemove(isPreventRemove, ({ data }) => {
		// FIXME: if they open and close the sheet, then isPreventRemove remains true and they can quit the quiz
		// TODO: fix this
		setIsPreventRemove(false)
		quitQuizRef.current?.present()
	})

	return (
		<>
			<View className='flex-1 pb-safe-offset-12'>
				<View className='bg-white border-b pt-safe border-b-soft-200'>
					<View className='flex-row items-center gap-4 px-5 android:pt-8 android:pb-6 ios:py-6'>
						<Pressable
							hitSlop={10}
							accessibilityLabel='Go back'
							onPress={() => router.back()}
							className='items-center justify-center bg-weak rounded-lg self-start gap-3 size-8 '>
							<Image
								source={require('@/assets/icons/chevron-left.svg')}
								className='size-3'
							/>
						</Pressable>

						<View className='flex-1'>
							{/* <Text className='text-[10px] uppercase tracking-widest text-neutral-400'>
								{course?.subject_id.name} - {chapter?.name}
							</Text> */}
							<Text variant='bold' className='text-base font-bold capitalize'>
								{lesson?.title} Quiz
							</Text>
						</View>

						<Pressable
							className='ml-auto pl-2'
							onPress={() => handleNavigation('skip')}>
							<Text className='text-sm text-secondary-300'>Skip Question</Text>
						</Pressable>
					</View>
				</View>

				{isQuestionsPending ? (
					<View className='flex-1 items-center gap-1 justify-center'>
						<Spinner color={colors.primary[300]} />
						<Text className='text-sm text-primary-300'>Getting lesson quiz...</Text>
					</View>
				) : (
					<>
						<KeyboardAwareScrollView
							showsVerticalScrollIndicator={false}
							bottomOffset={24}
							className='gap-6 flex-1'>
							<View className='p-4 mb-safe'>
								{currentQuestion ? (
									<GradientRenderer
										cssGradients={[
											'linear-gradient(180deg, rgba(111, 66, 193, 0.092) 2.11%, rgba(111, 66, 193, 0) 21.34%)',
										]}
										className='py-5 px-4 bg-white gap-5'>
										<View className='absolute -top-80 left-0'>
											<GridBg />
										</View>

										<View className='flex-row items-center justify-between gap-4'>
											{/* QUIZ HEADER */}
											<View className='flex-row items-center gap-1'>
												<Image
													source={require('@/assets/icons/question-line.svg')}
													className='size-6'
												/>
												<Text variant='bold' className='text-xs text-soft'>
													QUESTION {current + 1} OF {questionCount}
												</Text>
											</View>

											<QuizTimer time={time} startTimer={startTimer} />
										</View>

										{/* QUESTION */}
										<View className='bg-white border min-h-48 gap-10 justify-center items-center py-6 px-4 border-soft-200 rounded-xl'>
											<Text variant='medium' className='text-center'>
												{capitalize(currentQuestion.question_content) ?? ''}
											</Text>

											{currentQuestion.question_images?.length ? (
												currentQuestion.question_images.length > 1 ? (
													<View className='flex-row items-center justify-center gap-2 flex-wrap'>
														{currentQuestion.question_images.map(
															(image, index) => (
																// TODO: Show each/all image in a modal when clicked
																<View
																	key={image}
																	className='w-[48%] h-32 rounded-md overflow-hidden'>
																	<View className='absolute left-2 top-2 !z-[2] items-center justify-center size-5 rounded-full bg-neutral-300'>
																		<Text className='text-xs uppercase font-bold'>
																			{numberToLetter(
																				index + 1
																			)}
																		</Text>
																	</View>

																	<Image
																		source={{ uri: image }}
																		className='h-full w-full'
																		contentFit='cover'
																	/>
																</View>
															)
														)}
													</View>
												) : (
													<View>
														<Image
															source={{
																uri: currentQuestion
																	.question_images[0],
															}}
															className='h-32 w-full'
															contentFit='cover'
														/>
													</View>
												)
											) : null}
										</View>

										{currentQuestion.question_question_type?.trim() ===
										'MULTICHOICE' ? (
											<SingleChoiceQuestionType
												options={currentQuestion.options}
												selectAnswer={selectAnswer}
												isAnswer={isAnswer}
											/>
										) : currentQuestion.question_question_type?.trim() ===
										  'YES_OR_NO' ? (
											<YesNoQuestionType
												options={currentQuestion.options}
												selectAnswer={selectAnswer}
												isAnswer={isAnswer}
											/>
										) : currentQuestion.question_question_type?.trim() ===
										  'FILL_IN_THE_GAP' ? (
											<ShortAnswerQuestionType
												answered={answered}
												selectAnswer={selectAnswer}
												questionId={currentQuestion.question_id}
											/>
										) : null}

										{/* QUESTIONS STATUS */}
										<View className='bg-white p-6 gap-6 rounded-b-lg'>
											<View className='flex-row items-center justify-center gap-6'>
												<View className='flex-row items-center gap-2'>
													<View className='size-2.5 rounded-full bg-primary-300 border-2 border-primary-50' />
													<Text className='text-soft text-xs'>
														Answered
													</Text>
												</View>
												<View className='flex-row items-center gap-2'>
													<View className='size-2.5 rounded-full bg-soft border-2 border-weak' />
													<Text className='text-soft text-xs'>
														Unanswered
													</Text>
												</View>
											</View>

											<View className='flex-row items-center justify-center flex-wrap gap-x-10 gap-y-4'>
												{questions?.data?.map((question, index) => (
													<Pressable
														onPress={() => setCurrent(index)}
														key={question.question_id}
														className={`size-6 active:bg-primary-200 rounded-full items-center justify-center ${
															isAnswered(question.question_id)
																? 'bg-primary-100'
																: 'bg-weak'
														}`}>
														<Text
															className={`text-xs ${
																isAnswered(question.question_id)
																	? 'text-primary-300'
																	: 'text-soft'
															}`}>
															{index + 1}
														</Text>
													</Pressable>
												))}
											</View>
										</View>
									</GradientRenderer>
								) : (
									<EmptyScreen
										title='No question available'
										subtitle='This lesson has no quiz yet. Please try again later'
										illustration={
											<Image
												source={require('@/assets/icons/x-close.svg')}
												className='size-10'
											/>
										}
									/>
								)}
							</View>
						</KeyboardAwareScrollView>

						<View className='bg-white absolute bottom-0 left-0 p-6 pb-safe-offset-1 flex-row items-center gap-4 justify-center'>
							<Button
								onPress={() => handleNavigation('previous')}
								disabled={current === 1 || !currentQuestion}
								variant='ghost'
								className='flex-1'>
								Previous
							</Button>
							{questionCount > 0 && questionCount === current + 1 ? (
								<Button
									onPress={() => submitQuizRef.current?.present()}
									disabled={!currentQuestion}
									className='flex-1'>
									Submit
								</Button>
							) : (
								<Button
									onPress={() => handleNavigation('next')}
									disabled={!currentQuestion}
									className='flex-1'>
									Next
								</Button>
							)}
						</View>
					</>
				)}
			</View>

			<FullScreenLoader visible={isSubmitting} text='Submitting quiz...' />
			<QuitQuizSheet ref={quitQuizRef} />
			<SubmitQuizSheet
				ref={submitQuizRef}
				isSubmitting={isSubmitting}
				noOfAnswered={answered.length}
				noOfQuestions={questionCount}
				handleSubmission={handleSubmission}
			/>
			<QuizResultSheet
				ref={quizResultRef}
				currentChapter={chapter?.id ?? ''}
				hasNextChapter={hasNextChapter}
				hasNextModule={hasNextModule}
				nextChapterId={nextChapterId}
				nextModuleId={nextModuleId}
				onNext={onNext}
				result={result}
				resetQuiz={resetQuiz}
				setIsPreventRemove={setIsPreventRemove}
				module_id={module_id}
			/>
		</>
	)
}

export default Quiz
