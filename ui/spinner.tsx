import { colors } from '@/theme/colors'
import { ActivityIndicator, type ActivityIndicatorProps } from 'react-native'
import { twMerge } from 'tailwind-merge'
import { View } from './lean-view'
import { Text } from './typography'

interface SpinnerProps extends ActivityIndicatorProps {
	text?: string
	color?: string
	className?: string
}

export const Spinner = ({ text, color, className, ...props }: SpinnerProps) => {
	return (
		<View
			className={twMerge('flex-row items-center gap-1 self-center', className)}>
			<ActivityIndicator
				color={color ?? colors.primary['300']}
				size={20}
				{...props}
			/>

			{text ? (
				<Text className='text-sm font-geist-medium text-primary-300'>
					{text ?? 'Loading...'}
				</Text>
			) : null}
		</View>
	)
}