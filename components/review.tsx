import { getInitials } from '@/lib/string'
import type { SingleBundleResp } from '@/services/queries/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { twMerge } from 'tailwind-merge'
import { StarRating } from './star-rating'

type ReviewProps = {
	className?: string
	review: SingleBundleResp['reviews'][number]
	horizontal?: boolean
}

export const Review = ({ className, review, horizontal }: ReviewProps) => {
	return (
		<View className={twMerge('p-5 rounded-xl min-h-60 flex-1 gap-4 bg-white', className)}>
			<View className='flex-row items-center gap-2'>
				<StarRating rating={review.rating_rating} />
				<Text className='text-sm text-sub'>{review.rating_rating.toFixed(1)}</Text>
			</View>

			<Text
				numberOfLines={horizontal ? 2 : undefined}
				ellipsizeMode={horizontal ? 'tail' : undefined}
				className='text-soft leading-relaxed text-sm'>
				{review.rating_comment}
			</Text>

			<View className='flex-row mt-auto items-center gap-2'>
				<Avatar className='size-11 rounded-xl'>
					<AvatarImage
						source={{
							uri: review.user_profile_image,
						}}
						className='size-11 rounded-xl'
					/>
					<AvatarFallback className='text-base'>
						{getInitials(`${review.user_first_name} ${review.user_last_name}`)}
					</AvatarFallback>
				</Avatar>

				<View className='gap-0.5'>
					<Text variant='medium' className='text-xs capitalize'>
						{review.user_first_name} {review.user_last_name}
					</Text>
					<Text className='text-[10px] text-soft capitalize'>
						{review.user_user_type}
					</Text>
				</View>
			</View>
		</View>
	)
}
