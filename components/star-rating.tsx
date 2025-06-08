import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'

type StarRatingProps = {
	rating: number // The current rating (e.g., 1.5, 2.5, etc.)
	maxStars?: number // Maximum number of stars (default is 5)
}

export const StarRating = ({ rating, maxStars = 5 }: StarRatingProps) => {
	const renderStars = () => {
		const stars = []

		for (let i = 1; i <= maxStars; i++) {
			const isFilled = i <= rating // Fully filled star
			const isHalfFilled = i - 0.5 === rating // Half-filled star

			let star: unknown
			if (isFilled) {
				star = require('@/assets/icons/star.svg')
			} else if (isHalfFilled) {
				star = require('@/assets/icons/star-half-fill.svg')
			} else {
				star = require('@/assets/icons/star-line.svg')
			}

			// @ts-expect-error
			stars.push(<IconImage key={i} source={star} className='size-5' />)
		}
		return stars
	}

	return <View className='flex-row gap-1'>{renderStars()}</View>
}
