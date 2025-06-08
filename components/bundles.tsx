import { PLACEHOLDER_DATA } from '@/constants/config'
import {
	type ExamBundle,
	useGetExamBundlesQuery,
} from '@/services/queries/school'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Bundle } from './bundle'
import { SectionHeader } from './section-header'
import { BundleSkeleton } from './skeletons/bundle-skeleton'

type CoursesProps = {
	title: string
	exam_id: string
}

export const Bundles = ({ title, exam_id }: CoursesProps) => {
	const router = useRouter()

	const { data: bundles, isPending } = useGetExamBundlesQuery({
		exam_id,
	})

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ExamBundle>) => (
			<Bundle bundle={item} key={item.examinationbundle_id} className='mr-4' />
		),
		[]
	)

	const renderSkeleton = React.useCallback(
		() => <BundleSkeleton className='mr-4' />,
		[]
	)


	return (
		<View className='gap-4'>
			<SectionHeader
				title={title}
				onPress={() =>
					router.push({
						pathname: '/dashboard/categories/[bundle]',
						params: {
							// add "s" here to give e.g "National Exams"
							bundle: `${title}s`,
							exam_id,
						},
					})
				}
			/>

			<List
				horizontal
				className='h-[295]'
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : bundles}
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='px-5'
				renderItem={isPending ? renderSkeleton : renderItem}
				showsHorizontalScrollIndicator={false}
				scrollEnabled={!isPending}
				ListEmptyComponent={
					<Text className='text-center text-sm text-soft'>
						No bundles found
					</Text>
				}
			/>
		</View>
	)
}
