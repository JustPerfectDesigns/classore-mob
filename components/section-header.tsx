import { colors } from '@/theme/colors'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Pressable } from 'react-native'
import { twMerge } from 'tailwind-merge'

type SectionHeaderProps = {
	title: string
	icon?: string
	onPress?: () => void
	className?: string
}

export const SectionHeader = ({
	title,
	icon,
	onPress,
	className,
}: SectionHeaderProps) => {
	return (
		<View className={twMerge('flex-row items-center justify-between px-5 gap-2', className)}>
			<View className='flex-row items-center gap-2'>
				{icon ? <Image source={icon} className='size-5' /> : null}
				<Text variant='medium' className='text-surface capitalize'>
					{title}
				</Text>
			</View>

			{onPress ? (
				<Pressable
					accessibilityLabel={`Go to ${title.toLowerCase()} section`}
					className='p-1.5'
					hitSlop={14}
					onPress={onPress}>
					<IconImage
						source={require('@/assets/icons/chevron-right.svg')}
						className='size-3'
						tintColor={colors.surface}
					/>
				</Pressable>
			) : null}
		</View>
	)
}