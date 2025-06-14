import { getInitials } from '@/lib/string'
import { useGetLeaderboardQuery } from '@/services/queries/others'
import { useGetProfileQuery } from '@/services/queries/profile'
import type { SingleCourseResp } from '@/services/queries/types'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { Link } from 'expo-router'
import * as React from 'react'
import { GradientRenderer } from './gradient-renderer'
import { JoinCommunitySheet } from './sheets/join-community'

type CourseListFooterProps = {
	course: SingleCourseResp
}

const tags = [
	'algebra',
	'geometry',
	'calculus',
	'statistics',
	'trigonometry',
	'maths',
]

// TODO: Memorize this if react compiler does not
export const CourseListFooter = React.memo(
	({ course }: CourseListFooterProps) => {
		const joinCommunityRef = React.useRef<BottomSheetModal>(null)

		const { data: profile } = useGetProfileQuery()

		const exam = profile?.time_line.find(
			exam => exam.exam_type === course.chosen_bundle
		)
		const { data: leaderboard } = useGetLeaderboardQuery({
			examination: exam?.exam_type,
			examination_bundle: course.chosen_bundle,
		})

		const tutor = React.useMemo(() => {
			const chapter = course?.chapters.find(
				chapter => chapter.id === course?.current_chapter.id
			)
			const module = chapter?.modules.find(
				module =>
					module.id ===
					(course?.current_chapter_module
						? course?.current_chapter_module
						: chapter?.modules[0].id)
			)
			return module?.tutor
		}, [course])

		return (
			<View className='w-92vw mx-auto gap-4 pb-safe-offset-2'>
				{/* <Pressable
								onPress={onPress}
								disabled={data.chapters.length <= 5}
								className='p-4 gap-2 disabled:opacity-50 flex-row items-center justify-center bg-white rounded-b-xl'>
								<Text className='text-center text-sm text-primary-300 font-geist-medium'>
									{showMore ? 'Sell Less Chapters' : 'See All Chapters'}
								</Text>
								<Image
									source={require('@/assets/icons/chevron-down.svg')}
									className='size-3'
									tintColor={colors.primary[300]}
								/>
							</Pressable> */}

				<GradientRenderer
					cssGradients={[
						'linear-gradient(270deg, rgba(229, 215,255, 0.05) 0%, #FFFFFF 83.66%)',
					]}
					className='p-6 mt-4 bg-white rounded-lg overflow-hidden'>
					<View className='w-40 gap-4'>
						<Text variant='bold' className='text-sm'>
							Earn 10 Points
						</Text>
						<Text className='text-xs text-sub'>
							Get 10 points every time you complete chapter{' '}
						</Text>
					</View>

					<Image
						source={require('@/assets/illustrations/blockchain.svg')}
						className='size-24 absolute right-0 bottom-0'
					/>
				</GradientRenderer>

				<GradientRenderer
					cssGradients={[
						'linear-gradient(270deg, rgba(229, 215,255, 0.05) 0%, #FFFFFF 83.66%)',
					]}
					className='p-6 bg-white rounded-lg overflow-hidden'>
					<View className='w-40 gap-2'>
						<Text variant='bold' className='text-sm'>
							Leaderboard
						</Text>
						<View className='flex-row items-center gap-3'>
							<Text className='text-sm text-sub'>Current Position:</Text>
							<Text variant='bold' className='text-sm'>
								{leaderboard?.my_leader_board.at(0)?.position || '-'}
							</Text>
						</View>

						<Link
							href='/dashboard/(home)/leaderboard'
							suppressHighlighting
							className='text-sm text-primary-300 underline'>
							View Leaderboard
						</Link>
					</View>

					<Image
						source={require('@/assets/illustrations/trophy.svg')}
						className='size-32  absolute right-0 top-12'
					/>
				</GradientRenderer>

				{/* Join Community */}
				<View className='p-6 flex-row items-center justify-between gap-1 bg-white rounded-lg'>
					<View>
						<Text variant='medium' className='text-sm'>
							Join Maths Community Forum
						</Text>
						<Text className='text-xs'>Images</Text>
					</View>

					<Button
						onPress={() => joinCommunityRef.current?.present()}
						variant='ghost'
						className='bg-[#FEF2EB]'
						textClassName='text-secondary-300 text-sm font-geist-regular'>
						Join
					</Button>
				</View>

				{/* course instructors */}
				<View className='p-6 gap-4 bg-white rounded-lg'>
					<Text variant='medium' className='text-sm text-sub'>
						Course Instructors
					</Text>

					<View className='gap-2.5'>
						<View className='flex-row items-center gap-2'>
							<View className='size-8 items-center justify-center bg-primary-100 rounded-lg'>
								<Text className='uppercase text-sm text-primary-300 font-geist-bold'>
									{tutor
										? getInitials(`${tutor?.first_name} ${tutor?.last_name}`)
										: 'A'}
								</Text>
							</View>
							<Text className='text-sm text-main capitalize' variant='semibold'>
								{tutor?.first_name
									? `${tutor?.first_name} ${tutor?.last_name}`
									: 'Anonymous'}
							</Text>

							<Button
								variant='ghost'
								className='ml-auto py-1.5'
								textClassName='font-geist-regular text-sm'>
								Send Message
							</Button>
						</View>
					</View>
				</View>

				{/* tags */}
				<View className='p-6 gap-6 bg-white rounded-lg'>
					<Text variant='medium' className='text-sm'>
						Tags
					</Text>

					<View className='flex-row flex-wrap gap-x-2 gap-y-3'>
						{tags.map(tag => (
							<View
								key={tag}
								className='py-1.5 px-3 items-center justify-center bg-weak rounded'>
								<Text className='text-soft capitalize text-sm text-center'>
									{tag}
								</Text>
							</View>
						))}
					</View>
				</View>

				<JoinCommunitySheet ref={joinCommunityRef} />
			</View>
		)
	}
)