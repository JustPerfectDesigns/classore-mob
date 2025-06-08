import { Course } from '@/components/course'
import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { RenewPlanSheet } from '@/components/sheets/renew-plan'
import { CourseSkeleton } from '@/components/skeletons/course-skeleton'
import { BUNDLE_STATUS, PLACEHOLDER_DATA } from '@/constants/config'
import { useGetProfileQuery } from '@/services/queries/profile'
import {
	type MyCoursesResp,
	useGetMyCoursesQuery,
} from '@/services/queries/student'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Tabs } from '@/ui/tabs'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'

type CourseInfo = MyCoursesResp['data'][number]
const tabs = ['ongoing', 'pending', 'completed']

const CoursePage = () => {
	const renewSheetRef = React.useRef<BottomSheetModal>(null)
	const [activeTab, setActiveTab] = React.useState('')
	const { bundle_id, course } = useLocalSearchParams<{
		bundle_id: string
		course: string
	}>()

	const { data: profile } = useGetProfileQuery()
	const { data: courses, isPending } = useGetMyCoursesQuery({
		examination_bundle: bundle_id,
		limit: 15,
		status: activeTab.toUpperCase() as 'ONGOING' | 'PENDING' | 'COMPLETED',
	})

	const bundle = profile?.time_line.find(
		item => item.exam_bundle_details.id === bundle_id
	)

	const onPress = (course: CourseInfo) => {
		if (bundle?.status === BUNDLE_STATUS.EXPIRED) {
			renewSheetRef?.current?.present()
			return
		}

		router.navigate({
			pathname: '/dashboard/my-courses/course/[id]',
			params: {
				id: course.course_id,
			},
		})
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<CourseInfo>) => (
			<View className='w-92vw mx-auto pt-5'>
				<Course
					course={item}
					className='w-full'
					onPress={() => onPress(item)}
				/>
			</View>
		),

		[]
	)

	const renderSkeleton = React.useCallback(
		() => (
			<View className='px-4 pt-5'>
				<CourseSkeleton className='w-full' />
			</View>
		),
		[]
	)

	return (
		<>
			<SystemBars style='dark' />
			<View className='flex-1 bg-weak'>
				<PageHeader title={`${course} Prep Bundle`} />
				<List
					// @ts-expect-error
					data={isPending ? PLACEHOLDER_DATA : courses}
					renderItem={isPending ? renderSkeleton : renderItem}
					keyExtractor={(item, index) => String(index)}
					showsVerticalScrollIndicator={false}
					contentContainerClassName='pb-safe-offset-16'
					ListHeaderComponent={
						<View className='pt-6 w-92vw mx-auto'>
							<Tabs
								selectedTab={activeTab}
								setSelectedTab={setActiveTab}
								tabs={tabs}
							/>
						</View>
					}
					ListEmptyComponent={
						<View className='w-92vw mx-auto'>
							<EmptyScreen
								title='No Course'
								subtitle={`There are no available ${activeTab} courses`}
								className='mt-6'
								illustration={
									<Image
										source={require('@/assets/icons/graduation-cap-line.svg')}
										className='size-6'
									/>
								}
							/>
						</View>
					}
				/>
			</View>

			<RenewPlanSheet ref={renewSheetRef} bundle={bundle} />
		</>
	)
}

export default CoursePage
