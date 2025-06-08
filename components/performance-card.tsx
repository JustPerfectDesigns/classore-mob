import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { GradientRenderer } from './gradient-renderer'

export const PerformanceCard = () => {
	return (
		<GradientRenderer
			cssGradients={[
				'linear-gradient(270deg, rgba(229, 215, 255, 0.05) 0%, #FFFFFF 83.66%)',
			]}
			className='p-8 rounded-lg justify-center items-center border border-soft-200 gap-3'>
			<Text variant='bold' className='text-2xl'>
				85%
			</Text>

			<View className='bg-primary-100 py-1 px-4 rounded-full'>
				<Text className='text-sm text-center text-primary-300'>
					Overall Performance
				</Text>
			</View>

			<Text className='text-soft text-sm text-center'>
				You’re doing exceptionally well! You’re ahead of 83% of students on
				Classore, showcasing your remarkable dedication and effort. Keep shining
			</Text>
		</GradientRenderer>
	)
}