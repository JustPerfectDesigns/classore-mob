import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { Pressable } from 'react-native'
import { twMerge } from 'tailwind-merge'

type Props = {
	text: string
	maxLength?: number
	className?: string
}

export const ReadMoreReadLess = ({
	text,
	maxLength = 100,
	className,
}: Props) => {
	const [isExpanded, setIsExpanded] = React.useState(false)

	const toggleExpanded = () => setIsExpanded(!isExpanded)

	return (
		<View
			className={twMerge('flex-row gap-1 flex-wrap items-center', className)}>
			<Text
				className='text-sm text-soft leading-relaxed'
				ellipsizeMode='tail'
				numberOfLines={isExpanded ? undefined : 3}>
				{text}
			</Text>

			{text.length > maxLength ? (
				<Pressable onPress={toggleExpanded}>
					<Text className='text-secondary-300 text-xs'>
						{isExpanded ? 'Read Less' : 'Read More'}
					</Text>
				</Pressable>
			) : null}
		</View>
	)
}