import { BUNDLE_STATUS, PLACEHOLDER_DATA } from '@/constants/config'
import type { UserProps } from '@/services/queries/auth'
import {
	type MyCoursesResp,
	useGetMyCoursesQuery,
} from '@/services/queries/student'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Course } from './course'
import { SectionHeader } from './section-header'
import { RenewPlanSheet } from './sheets/renew-plan'
import { CourseSkeleton } from './skeletons/course-skeleton'

type CoursesProps = {
	bundle: UserProps['user_details']['time_line'][number]
}

type CourseInfo = MyCoursesResp['data'][number]

export const Courses = ({ bundle }: CoursesProps) => {
	const router = useRouter()
	const renewSheetRef = React.useRef<BottomSheetModal>(null)
	const { data, isPending } = useGetMyCoursesQuery({
		examination_bundle: bundle.exam_bundle_details.id,
		limit: 15,
		status: BUNDLE_STATUS.ONGOING,
	})
	const courses = data?.slice(0, 5)

	const onPress = (course: CourseInfo) => {
		if (bundle.status === BUNDLE_STATUS.EXPIRED) {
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
			<Course course={item} className='mr-4' onPress={() => onPress(item)} />
		),
		[]
	)

	const renderSkeleton = React.useCallback(
		() => <CourseSkeleton className='mr-4' />,
		[]
	)

	return (
		<>
			<View className='gap-4 relative mt-6'>
				<SectionHeader
					title={`${bundle.exam_bundle_details.name} Prep Bundles`}
					onPress={() =>
						router.push({
							pathname: '/dashboard/my-courses/[course]',
							params: {
								course: bundle.exam_bundle_details.name,
								bundle_id: bundle.exam_bundle_details.id,
							},
						})
					}
				/>

				<List
					horizontal={isPending || (data?.length ?? 0) >= 1}
					scrollEnabled={!isPending}
					className='h-[315]'
					// @ts-expect-error
					data={isPending ? PLACEHOLDER_DATA : courses}
					keyExtractor={(item, index) => String(index)}
					contentContainerClassName='px-5'
					waitForInitialLayout={true}
					renderItem={isPending ? renderSkeleton : renderItem}
					// ListEmptyComponent={
					// 	<EmptyScreen
					// 		illustration={
					// 			<View className='items-center justify-center size-11 rounded-md bg-weak'>
					// 				<Image
					// 					source={require('@/assets/icons/notification-off.svg')}
					// 					className='size-7'
					// 				/>
					// 			</View>
					// 		}
					// 		title='Bundle Expired'
					// 		subtitle='You don’t have active courses for this bundle, subscribe to activate your courses.'
					// 		btnLabel='Subscribe Now'
					// 		onPress={() => {}}
					// 	/>
					// }
				/>
			</View>

			<RenewPlanSheet ref={renewSheetRef} bundle={bundle} />
		</>
	)
}
