import { PLACEHOLDER_DATA } from '@/constants/config'
import { formatNumber } from '@/lib/number'
import { useGetExamBundlesQuery } from '@/services/queries/school'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import * as React from 'react'
import Animated, { Easing, FadeIn } from 'react-native-reanimated'
import { SectionHeader } from './section-header'
import { MyCoursesSkeleton } from './skeletons/my-courses-skeleton'

const ITEM_HEIGHT = 80
export const FeaturedExams = () => {
	const { data, isPending } = useGetExamBundlesQuery({
		is_popular: true,
	})
	const bundles = data?.slice(0, 10) || []

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<(typeof bundles)[number]>) => (
			<Animated.View
				entering={FadeIn.duration(1000).easing(Easing.inOut(Easing.quad))}
				key={item.examinationbundle_id}
				className='p-3.5 rounded-xl flex-row mr-4 items-center gap-4 bg-white'>
				<Image
					source={
						item.examinationbundle_banner
							? { uri: item.examinationbundle_banner }
							: require('@/assets/images/course-001.png')
					}
					className='size-16 rounded-lg'
					contentFit='cover'
				/>

				<View className='gap-2'>
					<Text variant='medium' className='capitalize'>
						{item.examinationbundle_name} Exam Prep Bundle
					</Text>

					<View className='flex-row items-center gap-20'>
						<View className='flex-row items-center gap-1'>
							<IconImage
								source={require('@/assets/icons/star.svg')}
								className='size-[16]'
							/>
							<Text className='text-sm text-soft'>
								{item.examinationbundle_rating ?? 0} (
								{formatNumber(item.raters ?? 0)})
							</Text>
						</View>

						<View className='flex-row items-center gap-1'>
							<IconImage
								source={require('@/assets/icons/user-line.svg')}
								className='size-[16]'
							/>
							<Text className='text-sm text-soft'>
								{formatNumber(item.enrolled)} Enrolled
							</Text>
						</View>
					</View>
				</View>
			</Animated.View>
		),
		[]
	)

	const renderSkeleton = React.useCallback(() => <MyCoursesSkeleton />, [])

	return (
		<View className='gap-4 mb-4'>
			<SectionHeader title='Featured Exams' />

			<List
				horizontal
				estimatedItemSize={263}
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='px-5'
				className='h-[88]'
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : bundles}
				renderItem={isPending ? renderSkeleton : renderItem}
				showsHorizontalScrollIndicator={false}
				scrollEnabled={!isPending}
			/>
		</View>
	)
}