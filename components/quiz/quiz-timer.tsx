import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'

type QuizTimerProps = {
	time: string
	startTimer: () => NodeJS.Timeout | number
}

export const QuizTimer = ({ time, startTimer }: QuizTimerProps) => {
	const remainingTimeFiveMin =
		Number.parseInt(time.split(':')[1]) < 5 && Number.parseInt(time.split(':')[0]) === 0

	React.useEffect(() => {
		const interval = startTimer()

		return () => clearInterval(interval)
	}, [startTimer])

	return (
		<View className='flex-row items-center gap-1'>
			<IconImage
				source={require('@/assets/icons/time.svg')}
				className='size-6'
				tintColor={colors.surface}
			/>
			<Text variant='bold' className='text-xs text-surface'>
				{time}
			</Text>
		</View>
	)
}
