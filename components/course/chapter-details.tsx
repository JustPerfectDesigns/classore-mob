import {
	useGetChapterQuery,
	useStartCourseMutation,
} from '@/services/queries/student'
import type { ChapterModuleProps, ChapterResp } from '@/services/queries/types'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Tabs } from '@/ui/tabs'
import { Text } from '@/ui/typography'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { QuizHistoryTab } from './tabs/quiz-history'
import { ResourcesTab } from './tabs/resources'
import { SummaryTab } from './tabs/summary'

const tabs = ['summary', 'resources', 'quiz history']

type ChapterDetailsProps = {
	hasPreviousChapter: boolean
	initialChapterId: string
	chapterId: string
	chapter: ChapterResp | null
	chapterProgress: number
	currentChapterId: string
	currentModuleId: string
	hasNextChapter: boolean
	hasNextModule: boolean
	hasPreviousModule: boolean
	isError: boolean
	isPending: boolean
	moduleList: ChapterModuleProps[]
	nextChapterId: string
	nextModuleId: string
	onSelectChapter: (chapterId: string) => void
	onSelectModule: (moduleId: string) => void
	previousModule: ChapterModuleProps | null
	currentModule: ChapterModuleProps | null
}

export const ChapterDetails = ({
	chapterId,
	chapterProgress,
	currentModuleId,
	initialChapterId,
	hasPreviousChapter,
	moduleList,
	onSelectModule,
	currentModule,
}: ChapterDetailsProps) => {
	const { id: course_id } = useLocalSearchParams<{ id: string }>()

	const [selected, setSelected] = React.useState(tabs[0] ?? '')

	const {
		data: chapter,
		isPending,
		isError,
	} = useGetChapterQuery({
		chapter_id: chapterId,
	})

	const { mutate: startCourseMutation } = useStartCourseMutation({
		course_id,
	})
	React.useEffect(() => {
		if (
			!hasPreviousChapter &&
			initialChapterId &&
			(chapter?.current_chapter_progress_percentage ?? 0) < 0
		) {
			startCourseMutation({
				chapter_id: initialChapterId,
				current_progress: chapter?.current_module_progress_percentage || 0,
			})
		}
	}, [chapter, hasPreviousChapter, initialChapterId, startCourseMutation])

	if (isPending) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Spinner className='flex-col gap-1.5' text='Loading chapter...' />
			</View>
		)
	}

	// if (isError) {
	// 	return <ErrorScreen hasFooter={false} />
	// }

	return (
		<Animated.View layout={LinearTransition.duration(500)} className='gap-4 pt-4'>
			{/* <View className='bg-neutral-400 h-72 flex-1' /> */}
			{/* <VideoPlayer
				source={currentModule?.video_array?.[0]?.secure_url || ''}
				courseId={course_id}
				moduleId={moduleList[0].id}
			/> */}

			<View className='flex-row w-92vw mx-auto items-center justify-between gap-4'>
				<Text
					variant='medium'
					numberOfLines={2}
					ellipsizeMode='tail'
					className='flex-1 leading-snug capitalize'>
					{chapter?.name}
				</Text>

				{/* <View className='flex-row gap-2'>
					<Pressable className='flex-row bg-white p-3 rounded-full self-start items-center gap-2'>
						<Image
							source={require('@/assets/icons/thumb-up-line.svg')}
							className='size-4'
						/>
						<Text className='text-xs text-soft'>1,356</Text>
					</Pressable>
					<Pressable className='flex-row bg-white p-3 rounded-full self-start items-center gap-2'>
						<Image
							source={require('@/assets/icons/thumb-down-line.svg')}
							className='size-4'
						/>
						<Text className='text-xs text-soft'>1,356</Text>
					</Pressable>
				</View> */}
			</View>

			<View>
				<Tabs
					tabs={tabs}
					selectedTab={selected}
					setSelectedTab={setSelected}
					className='mx-4 pr-8'
				/>

				{/* SUMMARY TAB */}
				{selected === 'summary' && chapter ? (
					<SummaryTab
						chapter={chapter}
						chapterProgress={chapterProgress}
						currentModuleId={currentModuleId}
						moduleList={moduleList}
						onSelectModule={onSelectModule}
						currentChapterId={chapterId}
					/>
				) : null}
				{/* {selected === 'transcript' ? <TranscriptTab /> : null} */}
				{selected === 'resources' ? <ResourcesTab currentModule={currentModule} /> : null}
				{selected === 'quiz history' ? (
					<QuizHistoryTab currentModule={currentModule} />
				) : null}
			</View>
		</Animated.View>
	)
}
