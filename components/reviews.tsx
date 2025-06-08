import type { SingleBundleResp } from '@/services/queries/types'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import { Link } from 'expo-router'
import * as React from 'react'
import { EmptyScreen } from './empty-screen'
import { Review } from './review'

type ReviewsProps = {
	reviews: SingleBundleResp['reviews']
	bundle_id: string
	bundle_name: string
}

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

export const Reviews = ({ reviews, bundle_name, bundle_id }: ReviewsProps) => {
	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<SingleBundleResp['reviews'][number]>) => (
			<Review className='w-80' review={item} key={item.rating_id} />
		),
		[]
	)

	return (
		<View className='pb-5 gap-1.5'>
			<View className='flex-row items-center justify-between gap-1 px-5'>
				<Text>Reviews</Text>

				{reviews.length ? (
					<Link
						suppressHighlighting
						href={{
							pathname: '/dashboard/categories/[bundle]/reviews',
							params: {
								bundle_id: bundle_id,
								bundle: bundle_name,
							},
						}}
						className='text-sm text-secondary-300'>
						View all
					</Link>
				) : null}
			</View>

			<List
				horizontal
				data={reviews.slice(0, 5)}
				keyExtractor={item => String(item.rating_id)}
				renderItem={renderItem}
				className='h-48'
				contentContainerClassName={`gap-4 px-5 ${
					!reviews.length ? 'w-full' : ''
				}`}
				showsHorizontalScrollIndicator={false}
				ListEmptyComponent={
					<EmptyScreen
						illustration={renderStars()}
						subtitle='No reviews here yet'
					/>
				}
			/>
		</View>
	)
}
