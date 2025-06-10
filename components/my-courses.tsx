import { PLACEHOLDER_DATA } from '@/constants/config'
import { useGetMyCoursesQuery } from '@/services/queries/student'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import React from 'react'
import { Pressable } from 'react-native'
import Animated, { Easing, FadeIn } from 'react-native-reanimated'
import { SectionHeader } from './section-header'
import { MyCoursesSkeleton } from './skeletons/my-courses-skeleton'
// import { MyCoursesLoader } from './skeletons/my-coruses-loader'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
export const MyCourses = () => {
	const router = useRouter()
	const { data, isPending } = useGetMyCoursesQuery({
		status: 'ONGOING',
	})
	const courses = data?.slice(0, 5) || []

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<(typeof courses)[number]>) => (
			<AnimatedPressable
				onPress={() =>
					router.navigate({
						pathname: '/dashboard/my-courses/course/[id]',
						params: {
							id: item.course_id,
						},
					})
				}
				entering={FadeIn.duration(1000).easing(Easing.inOut(Easing.quad))}
				key={item.subject_id}
				className='p-3.5 min-w-80 active:opacity-70 rounded-xl mr-4 flex-row items-center gap-6 bg-white'>
				<Image
					source={
						item.subject_banner
							? { uri: item.subject_banner }
							: require('@/assets/images/course-001.png')
					}
					className='size-16 rounded-lg'
					contentFit='cover'
				/>

				<View className='gap-1'>
					<Text variant='medium' className='capitalize'>
						{item.subject_name}
					</Text>

					<View className='flex-row items-center gap-10'>
						<View className='flex-row items-center gap-1'>
							<IconImage
								source={require('@/assets/icons/play-circle.svg')}
								className='size-5'
							/>
							<Text
								numberOfLines={2}
								ellipsizeMode='tail'
								className='text-sm text-soft capitalize'>
								{item.chapter_name}
							</Text>
						</View>

						<View className='w-10 h-[5] bg-[#EFEFEF] rounded-full'>
							<View
								style={{
									width: `${item.course_current_progress_percentage}%`,
								}}
								className='absolute top-0  z-10 left-0 h-[5] bg-primary-300 rounded-full'
							/>
						</View>
					</View>
				</View>
			</AnimatedPressable>
		),
		[]
	)

	const renderSkeleton = React.useCallback(() => <MyCoursesSkeleton />, [])

	return (
		<View className='gap-4'>
			<SectionHeader
				title='My Courses'
				icon={require('@/assets/icons/book.svg')}
				onPress={() => router.push('/dashboard/my-courses')}
			/>

			<List
				horizontal
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='px-4'
				className='h-[88]'
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : courses}
				renderItem={isPending ? renderSkeleton : renderItem}
				showsHorizontalScrollIndicator={false}
				scrollEnabled={!isPending}
				ListEmptyComponent={
					<View className='flex-1 flex-row items-center justify-center w-92vw'>
						<Text className='text-sm flex-1 text-soft text-center'>
							You don’t have any active courses yet.
						</Text>
					</View>
				}
			/>
		</View>
	)
}
