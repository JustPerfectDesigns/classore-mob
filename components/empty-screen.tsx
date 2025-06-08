import GridBg from '@/assets/illustrations/grid-bg'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { twMerge } from 'tailwind-merge'

type EmptyScreenProps = {
	title?: string
	subtitle: string
	illustration?: React.ReactNode
	className?: string
	btnLabel?: string
	btnVariant?: React.ComponentProps<typeof Button>['variant']
	onPress?: () => void
}

export const EmptyScreen = ({
	subtitle,
	illustration,
	title,
	className,
	btnLabel,
	onPress,
	btnVariant,
}: EmptyScreenProps) => {
	return (
		<View
			className={twMerge(
				'bg-white gap-3 p-10 min-h-44 rounded-lg items-center justify-center overflow-hidden w-full flex-1',
				className
			)}>
			<View className='absolute -top-96 left-0'>
				<GridBg />
			</View>

			{illustration}

			<View className='gap-1'>
				{title ? (
					<Text className='text-sm capitalize font-geist-medium text-center'>
						{title}
					</Text>
				) : null}
				<Text className='text-sm text-soft text-center'>{subtitle}</Text>
			</View>

			{btnLabel && onPress ? (
				<Button
					className='w-full'
					variant={btnVariant || 'ghost'}
					onPress={onPress}>
					{btnLabel}
				</Button>
			) : null}
		</View>
	)
}