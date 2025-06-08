import type { SingleCourseResp } from '@/services/queries/types'
import { colors } from '@/theme/colors'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { twMerge } from 'tailwind-merge'

type SubjectInfo = SingleCourseResp['chapters'][number]

type ChapterProps = {
	className?: string
	chapter: SubjectInfo
	current_chapter_id: string
}


export const Chapter = ({
	className,
	chapter,
	current_chapter_id,
}: ChapterProps) => {
	return (
		<View
			className={twMerge(
				'p-4 gap-1.5 border-b mx-5 bg-white border-b-soft-200',
				className
			)}>
			<View className='flex-row items-center justify-between gap-2'>
				<Text className='uppercase text-xs text-soft'>Chapter 1</Text>

				{current_chapter_id === chapter.id ? (
					<View className='flex-row rounded-md items-center py-1 px-2 gap-1.5 border border-secondary-300'>
						<View className='size-1.5 rounded-full bg-secondary-300' />
						<Text
							variant='medium'
							className='text-xs uppercase tracking-wide text-center text-secondary-300'>
							Ongoing
						</Text>
					</View>
				) : null}
			</View>

			<View className='flex-row items-center gap-2'>
				<Image
					source={require('@/assets/icons/folder-video-line.svg')}
					className='size-5'
					tintColor={colors.sub}
				/>
				<Text variant='medium' className='text-sm text-sub'>
					Algebra
				</Text>
			</View>
		</View>
	)
}