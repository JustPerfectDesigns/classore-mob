import { CourseActions } from '@/components/course-actions'
import { CourseListFooter } from '@/components/course-list-footer'
import { CourseVideoPlayer } from '@/components/course-video-player'
import { ChapterDetails } from '@/components/course/chapter-details'
import { PageHeader } from '@/components/page-header'
import { EMPTY_ARRAY } from '@/constants/config'
import { getStoredProgress, useCourse } from '@/hooks/use-course'
import {
	useFetchQuizQuery,
	useGetChapterQuery,
	useGetCourseQuery,
} from '@/services/queries/student'
import type { SingleCourseResp } from '@/services/queries/types'
import { colors } from '@/theme/colors'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Pressable, RefreshControl } from 'react-native'
import { toast } from 'sonner-native'

type SubjectInfo = SingleCourseResp['chapters'][number]
const SubjectPage = () => {
	const [isModalOpen, setIsModalOpen] = React.useState(false)
	const [refreshing, setRefreshing] = React.useState(false)
	const { id: course_id } = useLocalSearchParams()

	const {
		data: course,
		isPending,
		isError,
		error,
		refetch: refetchCourse,
	} = useGetCourseQuery({
		course_id: String(course_id),
		// refetchIntervalInBackground: true,
		// refetchInterval: 1000 * 2,
	})

	const { initialChapterId, initialModuleId } = React.useMemo(() => {
		if (!course?.chapters?.length) {
			return { initialChapterId: '', initialModuleId: '' }
		}
		const initialChapterId = course.chapters[0]?.id || ''
		const initialModuleId = course.chapters[0]?.modules?.[0]?.id || ''
		return { initialChapterId, initialModuleId }
	}, [course])

	const {
		isPending: isChapterPending,
		isError: isChapterError,
		refetch: refetchChapter,
	} = useGetChapterQuery({
		chapter_id: initialChapterId ?? '',
	})

	const chapters = React.useMemo(() => {
		if (isPending) return []
		return course?.chapters || []
	}, [course, isPending])

	const {
		chapterId,
		chapterList,
		courseProgress,
		currentChapter,
		currentChapterProgress,
		currentModule,
		currentModuleProgress,
		hasNextChapter,
		hasNextModule,
		hasPreviousChapter,
		hasPreviousModule,
		isQuizPassed,
		moduleId,
		moduleList,
		nextChapterId,
		nextModuleId,
		onNext,
		previousModule,
		setCurrentChapterId,
		setCurrentModuleId,
	} = useCourse({
		chapterId: initialChapterId,
		chapters,
		courseId: String(course_id),
		moduleId: initialModuleId,
		onProgressUpdate: async () => {},
	})

	const canAccessNextChapter = React.useMemo(() => {
		return (courseProgress ?? 0) > 50
	}, [courseProgress])

	const safeChapters = React.useMemo(() => {
		return Array.isArray(chapters) ? chapters : []
	}, [chapters])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const nextChapter = React.useMemo(() => {
		if (!currentChapter?.id) return ''

		const currentChapterIndex = safeChapters.findIndex(
			chapter => chapter.id === currentChapter?.id
		)
		if (currentChapterIndex === -1) return ''

		return chapters[currentChapterIndex + 1]?.id || ''
	}, [safeChapters, currentChapter?.id])

	const isChapterLocked = React.useCallback(
		(chapterId: string) => {
			if (!chapterId || !currentChapter?.id) return true

			if (chapterId === nextChapter && canAccessNextChapter) return false

			const dripping = course?.subject_id.chapter_dripping ?? 'NO'
			if (dripping === 'NO') return false
			if (chapterId === currentChapter?.id) return false
			const chapterIndex = safeChapters.findIndex(
				chapter => chapter.id === chapterId
			)
			const currentChapterIndex = safeChapters.findIndex(
				chapter => chapter.id === currentChapter?.id
			)

			if (chapterIndex < currentChapterIndex) return false
			if (chapterIndex === currentChapterIndex + 1 && canAccessNextChapter)
				return false

			return true
		},
		[
			safeChapters,
			currentChapter?.id,
			nextChapter,
			canAccessNextChapter,
			course?.subject_id.chapter_dripping,
		]
	)

	const onSelectChapter = (chapterId: string) => {
		const chapterExists = safeChapters.some(chapter => chapter.id === chapterId)
		if (!chapterExists) {
			toast.error('Chapter not found')
			return
		}
		const locked = isChapterLocked(chapterId)
		if (locked) {
			toast.error('Chapter is locked. Complete previous chapter to unlock')
			return
		}
		setCurrentChapterId(chapterId)
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const renderItem = React.useCallback(
		({ item, index }: ListRenderItemInfo<SubjectInfo>) => {
			const last_child = index === (course?.chapters.length ?? 1) - 1
			const locked = isChapterLocked(item.id)

			return (
				<Pressable
					onPress={() => !locked && onSelectChapter(item.id)}
					className={`p-4 gap-1.5 active:opacity-60 border-b w-92vw mx-auto bg-white border-b-soft-200 ${index === 0 ? 'rounded-t-lg' : last_child ? 'rounded-b-lg border-b-0' : ''}`}>
					<View className='flex-row items-center justify-between gap-2'>
						<Text className='uppercase text-xs text-soft'>
							Chapter {index + 1}
						</Text>

						{chapterId === item.id ? (
							<View className='flex-row rounded-md items-center py-1 px-2 gap-1.5 border border-secondary-300'>
								<View className='size-1.5 rounded-full bg-secondary-300' />
								<Text
									variant='medium'
									className='text-xs uppercase tracking-wide text-center text-secondary-300'>
									Ongoing
								</Text>
							</View>
						) : item.is_completed ? (
							<View className='flex-row rounded-md items-center py-1 px-2 gap-1.5 border border-primary-300'>
								<View className='size-1.5 rounded-full bg-primary-300' />
								<Text
									variant='medium'
									className='text-xs uppercase tracking-wide text-center text-primary-300'>
									COMPLETED
								</Text>
							</View>
						) : locked ? (
							<Image
								source={require('@/assets/icons/lock-line.svg')}
								className='size-4'
							/>
						) : null}
					</View>

					<View className='flex-row items-center gap-2'>
						<Image
							source={require('@/assets/icons/folder-video-line.svg')}
							className='size-5'
							tintColor={chapterId === item.id ? colors.sub : colors.soft}
						/>
						<Text
							variant='medium'
							className={`text-sm capitalize ${chapterId === item.id ? 'text-sub' : 'text-soft'}`}>
							{item.name}
						</Text>
					</View>
				</Pressable>
			)
		},
		[course?.chapters.length, chapterId, isChapterLocked]
	)

	/**
	 * This effect sets initial chapter and module state based on the course's `initialChapterId` and `initialModuleId` props.
	 * If a stored progress exists for the course, it will be used instead of the initial ids.
	 * Otherwise, the initial ids will be used.
	 */
	React.useEffect(() => {
		if (initialChapterId && initialModuleId && !isPending) {
			let shouldSetInitialValues = true

			try {
				const storedProgress = getStoredProgress(String(course_id))
				if (storedProgress) {
					const chapterExists = chapters.some(
						ch => ch.id === storedProgress.chapterId
					)
					const moduleExists =
						chapterExists &&
						chapters
							.find(ch => ch.id === storedProgress.chapterId)
							?.modules.some(m => m.id === storedProgress.moduleId)

					if (chapterExists && moduleExists) {
						setCurrentChapterId(storedProgress.chapterId)
						setCurrentModuleId(storedProgress.moduleId)
						shouldSetInitialValues = false
					}
				}
			} catch (e) {
				// console.error('Error reading stored progress:', e)
			}

			if (shouldSetInitialValues) {
				setCurrentChapterId(initialChapterId)
				setCurrentModuleId(initialModuleId)
			}
		}
	}, [
		initialChapterId,
		initialModuleId,
		chapters,
		course_id,
		isPending,
		setCurrentChapterId,
		setCurrentModuleId,
	])

	const onRefresh = React.useCallback(() => {
		setRefreshing(true)
		refetchChapter()
		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetchChapter])


	useFetchQuizQuery({
		module_id: currentModule?.id || '',
	})

	if (isPending || isChapterPending) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Spinner
					className='flex-col gap-1.5'
					text={
						isPending
							? 'Getting course details...'
							: 'Getting chapter details...'
					}
				/>
			</View>
		)
	}

	// if (isError || isChapterError) {
	// 	return (
	// 		<ErrorScreen
	// 			hasFooter
	// 			onRetry={() => {
	// 				refetchCourse()
	// 				refetchChapter()
	// 			}}
	// 		/>
	// 	)
	// }

	return (
		<>
			<View className='flex-1 bg-weak'>
				<PageHeader
					title={course?.subject_id?.name || ''}
					leftComponent={
						<View className='bg-[#FEF2EB] py-1.5 px-4 rounded-full'>
							<Text className='text-sm text-secondary-300'>Active Plan</Text>
						</View>
					}
				/>
				<CourseVideoPlayer
					source={currentModule?.video_array?.[0]?.derived_url || ''}
					courseId={String(course_id)}
					moduleId={moduleList[0].id}
					isModalOpen={isModalOpen}
					moduleProgress={currentModuleProgress}
				/>

				<List
					data={course?.chapters ?? EMPTY_ARRAY}
					keyExtractor={item => String(item.id)}
					renderItem={renderItem}
					extraData={chapterId}
					contentContainerClassName={`pb-safe ${refreshing ? 'pt-safe' : ''}`}
					ListHeaderComponentClassName='pb-4'
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							title='Refreshing...'
							colors={[colors.primary[300]]}
							tintColor={colors.primary[300]}
							titleColor={colors.primary[300]}
							onRefresh={onRefresh}
						/>
					}
					ListHeaderComponent={
						<>
							<ChapterDetails
								initialChapterId={initialChapterId}
								chapterId={chapterId}
								chapter={currentChapter}
								chapterProgress={currentChapterProgress}
								currentChapterId={chapterId}
								currentModuleId={moduleId}
								hasNextChapter={hasNextChapter}
								hasNextModule={hasNextModule}
								hasPreviousChapter={hasPreviousChapter}
								hasPreviousModule={hasPreviousModule}
								isError={isChapterError}
								isPending={isChapterPending}
								moduleList={moduleList}
								nextChapterId={nextChapterId}
								nextModuleId={nextModuleId}
								currentModule={currentModule}
								onSelectChapter={setCurrentChapterId}
								onSelectModule={setCurrentModuleId}
								previousModule={previousModule}
							/>

							<View className='flex-row mt-4 w-92vw mx-auto items-center gap-2 p-4 rounded-lg bg-white justify-between'>
								<Text className='text-sm text-soft uppercase flex-1'>
									All Chapters
								</Text>

								<View className='flex-row items-center gap-2'>
									<View className='w-16 ml-auto h-[6] bg-[#EFEFEF] rounded-full'>
										<View
											style={{
												width: `${course?.current_progress_percentage ?? 0}%`,
											}}
											className='absolute top-0 z-10 left-0 h-[6] bg-primary-300 rounded-full'
										/>
									</View>
									<Text variant='semibold' className='text-sm'>
										{course?.current_progress_percentage}%
									</Text>
								</View>
							</View>
						</>
					}
					ListFooterComponentClassName='px-5 gap-4'
					// @ts-expect-error
					ListFooterComponent={() => <CourseListFooter course={course} />}
				/>
				<CourseActions
					isQuizPassed={isQuizPassed}
					currentModuleProgress={currentModuleProgress}
					onNext={onNext}
					currentChapterId={chapterId}
					currentModuleId={moduleId}
					hasNextModule={hasNextModule}
					setIsModalOpen={setIsModalOpen}
				/>
			</View>
		</>
	)
}

export default SubjectPage
