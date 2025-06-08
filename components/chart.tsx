import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'

export const Chart = () => {
	return (
		<View className='p-4 rounded-lg border border-soft-200 flex-row gap-3'>
			<View>
				<Text variant='bold'>459 hours spent</Text>
			</View>
		</View>
	)
}