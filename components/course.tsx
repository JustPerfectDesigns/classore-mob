import { capitalize } from '@/lib/string'
import type { MyCoursesResp } from '@/services/queries/student'
import { colors } from '@/theme/colors'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Pressable } from 'react-native'
import { twMerge } from 'tailwind-merge'

interface CourseProps {
	course: MyCoursesResp['data'][number]
	className?: string
	onPress?: () => void
}

export const Course = ({ className, course, onPress }: CourseProps) => {
	return (
		<Pressable
			className={twMerge(
				'p-3.5 rounded-xl w-[335] gap-4 active:opacity-90 bg-white',
				className
			)}
			onPress={onPress}>
			<View>
				<Image
					source={
						course.examBundle_banner
							? { uri: course.subject_banner }
							: require('@/assets/images/course-001.png')
					}
					className='w-full h-52 rounded-lg'
					contentFit='cover'
				/>

				<View className='flex-row items-center gap-1 absolute top-2 right-2 bg-white px-1.5 py-1 rounded-md'>
					<Image
						source={require('@/assets/icons/time.svg')}
						className='size-[16]'
						tintColor={colors.primary[700]}
					/>

					<Text
						numberOfLines={2}
						ellipsizeMode='tail'
						className='text-sm text-primary-700'>
						15hrs
					</Text>
				</View>
			</View>

			<View className='gap-4 pb-1'>
				<View className='gap-1'>
					<Text variant='medium' className='capitalize'>
						{course.subject_name} Tutorials
					</Text>
					<Text
						className='text-sm text-soft'
						numberOfLines={1}
						ellipsizeMode='tail'>
						{capitalize(course.subject_description)}
					</Text>
				</View>

				<View className='border-t border-t-soft-200 pt-4 flex-row items-center gap-3.5'>
					<View className='flex-row items-center gap-1'>
						<Image
							source={require('@/assets/icons/play-circle.svg')}
							className='size-[16]'
						/>
						<Text className='text-sm text-soft'>
							{course.no_of_videos} Videos
						</Text>
					</View>
					<View className='flex-row items-center gap-1'>
						<Image
							source={require('@/assets/icons/file-text.svg')}
							className='size-[16]'
						/>
						<Text className='text-sm text-soft'>
							{course.no_of_attachments} Materials
						</Text>
					</View>

					<View className='w-16 ml-auto h-[6] bg-[#EFEFEF] rounded-full'>
						<View
							style={{
								width: `${course.course_progress}%`,
							}}
							className='absolute top-0 z-10 left-0 h-[6] bg-primary-300 rounded-full'
						/>
					</View>
				</View>
			</View>
		</Pressable>
	)
}