import { generateCalendarDays } from '@/lib/date'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { format } from 'date-fns'
import * as React from 'react'
import { FlatList, type ListRenderItemInfo } from 'react-native'

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
type CalendarDatesProps = {
	showDates: boolean
	currentDate: Date
	setShowDates: React.Dispatch<React.SetStateAction<boolean>>
}

export const CalendarDates = ({
	currentDate,
	showDates,
	setShowDates,
}: CalendarDatesProps) => {
	const calendarDays = React.useMemo(
		() => generateCalendarDays(currentDate),
		[currentDate]
	)

	const renderDay = React.useCallback(({ item }: ListRenderItemInfo<Date>) => {
		const currentDate =
			format(new Date(), 'yyyy-MM-dd') === format(item, 'yyyy-MM-dd')

		if (!item) {
			return <View className='w-[14.28%] h-1 items-center justify-center' />
		}

		return (
			<View
				className={`w-[14.28%] h-10 items-center justify-center ${currentDate ? 'bg-primary-300 rounded-lg' : 'bg-transparent'}`}>
				<Text
					className={`text-sm ${currentDate ? 'text-white font-geist-semibold' : 'text-sub font-geist-regular'}`}>
					{format(item, 'dd')}
				</Text>
			</View>
		)
	}, [])

	return (
		<>
			{showDates ? (
				<FlatList
					data={calendarDays}
					numColumns={7}
					scrollEnabled={false}
					keyExtractor={(item, index) => index.toString()}
					renderItem={renderDay}
					ListHeaderComponent={
						<View className='flex-row justify-between mt-4'>
							{days.map(day => (
								<Text
									key={day}
									className='w-[14.28%] text-sm text-[#B5BEC6] h-5 text-center'>
									{day}
								</Text>
							))}
						</View>
					}
					// ListFooterComponent={
					// 	<Pressable
					// 		onPress={() => setShowDates(false)}
					// 		className='pt-4 pb-2 w-full'>
					// 		<Text className='text-primary-300 text-center text-sm'>
					// 			Close Calendar
					// 		</Text>
					// 	</Pressable>
					// }
				/>
			) : null}
		</>
	)
}
