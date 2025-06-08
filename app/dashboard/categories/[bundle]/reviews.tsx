import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { Review } from '@/components/review'
import { DropReviewSheet } from '@/components/sheets/drop-review'
import { ReviewSkeleton } from '@/components/skeletons/review-skeleton'
import { StarRating } from '@/components/star-rating'
import { PLACEHOLDER_DATA } from '@/constants/config'
import { formatNumber } from '@/lib/number'
import { type ReviewResp, useGetReviewsQuery } from '@/services/queries/review'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Pagination } from '@/ui/pagination'
import { SkeletonLoader, SkeletonLoaderGroup } from '@/ui/skeleton-loader'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'

const renderStars = () => {
	return (
		<View className='flex-row gap-1 items-center'>
			{[...Array(5)].map((_, i) => (
				<IconImage
					// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
					key={i}
					source={require('@/assets/icons/star.svg')}
					tintColor='#868C98'
					className='size-5'
				/>
			))}
		</View>
	)
}

const Reviews = () => {
	const { bundle_id } = useLocalSearchParams<{ bundle_id: string }>()
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const [refreshing, setRefreshing] = React.useState(false)

	const {
		data: reviews,
		isPending,
		refetch,
	} = useGetReviewsQuery({
		purpose: 'EXAM_BUNDLE',
		purpose_id: bundle_id,
	})

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ReviewResp['data'][number]>) => (
			<Review className='mx-5 mt-4' review={item} key={item.rating_id} />
		),
		[]
	)

	const renderSkeleton = React.useCallback(() => <ReviewSkeleton />, [])

	const onRefresh = React.useCallback(async () => {
		setRefreshing(true)

		await refetch()

		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetch])

	return (
		<>
			<SystemBars style='dark' />
			<PageHeader title='All Reviews' />

			<View className='bg-weak flex-1'>
				<List
					// @ts-expect-error
					data={isPending ? PLACEHOLDER_DATA : reviews?.data}
					renderItem={isPending ? renderSkeleton : renderItem}
					keyExtractor={(item, index) => String(index)}
					scrollEnabled={!isPending}
					// refreshControl={<Refresher refreshing={refreshing} onRefresh={onRefresh} />}
					showsVerticalScrollIndicator={false}
					contentContainerClassName='pb-safe-offset-20'
					ListHeaderComponent={
						<>
							<View className='flex-row items-center gap-4 p-5'>
								<View className='py-1.5 px-6 rounded bg-white'>
									<Text className='text-sm text-sub'>All Ratings</Text>
								</View>

								<View className='flex-row items-center gap-6'>
									{[1, 2, 3, 4, 5].map(star => (
										<View key={star} className='flex-row items-center gap-1'>
											<Text className='text-sm'>{star}</Text>
											<IconImage
												source={require('@/assets/icons/star.svg')}
												className='size-4'
											/>
										</View>
									))}
								</View>
							</View>

							<View className='gap-2 px-5 py-6 mx-5 bg-white rounded-xl'>
								<Text className='text-sm text-soft'>Overall Rating</Text>

								<View className='flex-row items-center justify-between gap-3'>
									<SkeletonLoaderGroup show={isPending}>
										<SkeletonLoader>
											<View className='flex-row items-center gap-2'>
												<Text variant='semibold' className='text-xl'>
													{reviews?.overall_rating ?? 0} /5.00
												</Text>

												<StarRating rating={reviews?.overall_rating ?? 0} />
											</View>
										</SkeletonLoader>

										<SkeletonLoader>
											<Text className='text-sm ml-auto'>
												({formatNumber(reviews?.meta.itemCount ?? 0)}{' '}
												{(reviews?.meta?.itemCount ?? 0) >= 10
													? 'ratings'
													: 'rating'}
												)
											</Text>
										</SkeletonLoader>
									</SkeletonLoaderGroup>
								</View>
							</View>
						</>
					}
					ListFooterComponent={
						!isPending && reviews?.data.length ? (
							<Pagination totalPage={reviews?.meta.pageCount} />
						) : null
					}
					ListEmptyComponent={
						<EmptyScreen
							illustration={renderStars()}
							subtitle='No reviews here yet'
							className='mx-5 mt-4'
						/>
					}
				/>

				<View className='px-8 pt-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
					<Button onPress={() => sheetRef.current?.present()} className='flex-1'>
						Write Review
					</Button>
				</View>
			</View>

			<DropReviewSheet ref={sheetRef} bundle_id={bundle_id} />
		</>
	)
}

export default Reviews
