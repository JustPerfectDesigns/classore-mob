import { BackBtn } from '@/components/back-btn'
import { ErrorScreen } from '@/components/error-screen'
import { VideoPlayer } from '@/components/player'
import { ReadMoreReadLess } from '@/components/readmore-readless'
import { capitalize } from '@/lib/string'
import { useGetSingleExamBundleQuery } from '@/services/queries/school'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { Text } from '@/ui/typography'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import type { VideoRef } from 'react-native-video'

type LocalSearchParams = {
	bundle: string
	subject: string
	exam_bundle_id: string
}

const MORE_CHAPTERS = 10

const SubjectPreview = () => {
	const videoRef = React.useRef<VideoRef>(null)
	const [showMore, setShowMore] = React.useState(false)
	const [isFullscreen, setIsFullscreen] = React.useState(false)
	const {
		bundle,
		subject: subject_id,
		exam_bundle_id,
	} = useLocalSearchParams<LocalSearchParams>()
	const { data } = useGetSingleExamBundleQuery({
		exam_id: exam_bundle_id,
	})

	const subject = data?.subjects.find(subject => subject.id === subject_id)

	const subject_chapters = subject?.chapters.slice(
		0,
		showMore ? subject?.chapters.length : MORE_CHAPTERS
	)

	if (!subject) {
		return <ErrorScreen hasFooter={false} />
	}

	return (
		<>
			<SystemBars style='dark' />
			<ScrollView
				scrollEnabled={!isFullscreen}
				className={`flex-1 bg-white ${isFullscreen ? '' : 'pt-safe-offset-4'}`}
				contentContainerClassName='pb-safe-offset-14'
				showsVerticalScrollIndicator={false}>
				<View className='w-92vw mx-auto'>
					<BackBtn />
				</View>

				<View className='w-92vw mt-4 mx-auto'>
					<Text className='text-xs uppercase tracking-widest text-soft'>
						{data?.name} prep Bundle
					</Text>
					<Text variant='bold' className='text-2xl capitalize'>
						{subject.name} Preview
					</Text>
				</View>

				<View className='bg-weak w-92vw mx-auto p-4 gap- rounded-md flex-row items-center flex-wrap'>
					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/play-circle.svg')}
							className='size-5'
						/>
						<Text className='text-sm text-soft'>
							{subject.number_of_chapters} Chapter
							{subject.number_of_chapters > 1 ? 's' : ''}
						</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/file-text.svg')}
							className='size-5'
						/>
						<Text className='text-sm text-soft'>
							{subject.number_of_materials} Materials
						</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/file-text.svg')}
							className='size-5'
						/>
						<Text className='text-sm text-soft'>{subject.total_quizes} Quizzes</Text>
					</View>
				</View>

				<VideoPlayer
					uri={subject.videos?.at(0)?.secure_url ?? ''}
					ref={videoRef}
					onFullscreenChange={setIsFullscreen}
				/>

				<View className='w-92vw mx-auto mt-6'>
					<Text className='text-xs uppercase tracking-widest text-sub'>
						Subject Description
					</Text>

					<ReadMoreReadLess
						text={capitalize(subject.description ?? '')}
						className='pt-2'
					/>
				</View>

				<View className='w-92vw mx-auto mt-6 gap-2 rounded-lg bg-white'>
					<Text className='text-xs uppercase tracking-widest text-sub'>
						Course Chapters
					</Text>

					<View className='gap-2'>
						{subject_chapters?.map((chapter, index) => (
							<View key={chapter.id} className='gap-1 flex-row items-center'>
								<Text className='uppercase text-xs text-soft'>
									Chapter {index + 1}:
								</Text>
								<Text variant='medium' className='text-sm capitalize text-soft'>
									{chapter.name}
								</Text>
							</View>
						))}

						{subject.chapters.length > MORE_CHAPTERS ? (
							<Pressable
								hitSlop={10}
								onPress={() => setShowMore(!showMore)}
								className='p-2 gap-2 disabled:opacity-50 flex-row items-center justify-center bg-white rounded-b-xl'>
								<Text className='text-center text-sm text-primary-300 font-geist-medium'>
									{showMore ? 'Sell Less Chapters' : 'See All Chapters'}
								</Text>
								<IconImage
									source={require('@/assets/icons/chevron-down.svg')}
									className='size-3'
									tintColor={colors.primary[300]}
								/>
							</Pressable>
						) : null}
					</View>
				</View>
			</ScrollView>
		</>
	)
}

export default SubjectPreview
