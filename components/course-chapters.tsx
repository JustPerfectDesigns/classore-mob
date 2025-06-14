import type { ChapterResp } from '@/services/queries/types'
import { colors } from '@/theme/colors'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Pressable } from 'react-native'

type CourseChaptersProps = {
	chapters: ChapterResp[]
	chapterId: string
	onSelectChapter: (chapterId: string) => void
	isChapterLocked: (chapterId: string) => boolean
	nextModuleId: string
	previousChapter: ChapterResp | null
}

export const CourseChapters = ({
	chapters,
	chapterId,
	isChapterLocked,
	onSelectChapter,
}: CourseChaptersProps) => {
	return (
		<View>
			{chapters.map((chapter, index) => {
				const locked = isChapterLocked(chapter.id)
				const last_child = chapter.id === chapters[chapters.length - 1]?.id

				return (
					<Pressable
						key={chapter.id}
						onPress={() => onSelectChapter(chapter.id)}
						className={`p-4 gap-1.5 active:opacity-60 border-t w-92vw mx-auto bg-white border-t-soft-200 ${
							index === 0 ? 'rounded-t-lg' : last_child ? 'rounded-b-lg' : ''
						}`}>
						<View className='flex-row items-center justify-between gap-2'>
							<Text className='uppercase text-xs text-soft'>Chapter {index + 1}</Text>

							{chapterId === chapter.id ? (
								<View className='flex-row rounded-md items-center py-1 px-2 gap-1.5 border border-secondary-300'>
									<View className='size-1.5 rounded-full bg-secondary-300' />
									<Text
										variant='medium'
										className='text-xs uppercase tracking-wide text-center text-secondary-300'>
										Ongoing
									</Text>
								</View>
							) : chapter.is_completed ? (
								<View className='flex-row rounded-md items-center py-1 px-2 gap-1.5 border border-primary-300'>
									<View className='size-1.5 rounded-full bg-primary-300' />
									<Text
										variant='medium'
										className='text-xs uppercase tracking-wide text-center text-primary-300'>
										COMPLETED
									</Text>
								</View>
							) : locked ? (
								<IconImage
									source={require('@/assets/icons/lock-line.svg')}
									className='size-4'
								/>
							) : null}
						</View>

						<View className='flex-row items-center gap-2'>
							<Image
								source={require('@/assets/icons/folder-video-line.svg')}
								className='size-5'
								tintColor={chapterId === chapter.id ? colors.sub : colors.soft}
							/>
							<Text
								variant='medium'
								className={`text-sm capitalize ${
									chapterId === chapter.id ? 'text-sub' : 'text-soft'
								}`}>
								{chapter.name}
							</Text>
						</View>
					</Pressable>
				)
			})}
		</View>
	)
}
