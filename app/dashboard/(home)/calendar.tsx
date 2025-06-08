import { CalendarDates } from '@/components/calendar/calendar-dates'
import { Event } from '@/components/event'
import { PageHeader } from '@/components/page-header'
import { SelectSheet } from '@/components/sheets/select'
import { getMonthDays } from '@/lib/date'
import { generateMonths, generateYears } from '@/lib/string'
import {
	type EventsResp,
	useGetUpcomingEventsQuery,
} from '@/services/queries/others'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { addMonths, format, getDaysInMonth, subMonths } from 'date-fns'
import * as React from 'react'
import { Pressable } from 'react-native'

// const tabs = ["today", "this week", "this month"];
// type Tabs = "TODAY" | "THIS_WEEK" | "THIS_MONTH" | "THIS_YEAR";

const years = generateYears()
const months = generateMonths()

type CalendarEvent = EventsResp[number]['events'][number]
type CalendarEventInfo = CalendarEvent & {
	is_live?: boolean
	last_child?: boolean
}

const getActiveEvent = (event: CalendarEvent) => {
	if (!event) return false

	const now = new Date() // Cache the current time to avoid repeated calls
	now.setMinutes(0, 0, 0) // Normalize to the start of the hour

	const start = new Date(event.date)
	start.setHours(event.start_hour, 0, 0, 0) // Set start time to the hour

	const end = new Date(event.date)
	end.setHours(event.end_hour, 0, 0, 0) // Set end time to the hour

	return start <= now && end >= now
}

const now = new Date()

const Calendar = () => {
	const [currentDate, setCurrentDate] = React.useState(now)
	const [showDates, setShowDates] = React.useState(false)

	const yearsSheetRef = React.useRef<BottomSheetModal>(null)
	const monthsSheetRef = React.useRef<BottomSheetModal>(null)

	const { data, isPending } = useGetUpcomingEventsQuery({
		month: currentDate.getMonth(),
		year: currentDate.getFullYear(),
	})

	// get events that starts from current date to the future and add is_live property
	const events =
		data
			?.flatMap(event => event.events)
			// .filter(
			// 	event =>
			// 		format(event.date, 'yyyy-MM-dd') >= format(currentDate, 'yyyy-MM-dd')
			// )
			.map(event => ({
				...event,
				is_live: getActiveEvent(event),
			})) ?? []

	const month = format(currentDate, 'MMMM')
	const year = format(currentDate, 'yyyy')

	const formattedDays = React.useMemo(() => {
		const daysInMonth = getDaysInMonth(currentDate)
		const currentMonth = format(currentDate, 'MMM')
		return `${currentMonth} 1 - ${currentMonth} ${daysInMonth}`
	}, [currentDate])

	const goToNextMonth = () => {
		setCurrentDate(addMonths(currentDate, 1))
	}

	const goToPrevMonth = () => {
		setCurrentDate(subMonths(currentDate, 1))
	}

	const renderItem = React.useCallback(
		({ item, index }: ListRenderItemInfo<CalendarEventInfo>) => (
			<View
				className={`bg-white w-92vw mx-auto p-4 ${index === events.length - 1 ? 'pb-4 rounded-b-lg' : 'pb-0 pt-0'}`}>
				<Event event={item} className='border border-soft-200 rounded-lg' />
			</View>
		),
		[events.length]
	)

	return (
		<>
			<PageHeader
				title='Calendar'
				leftComponent={
					<Pressable
						onPress={() => setShowDates(prev => !prev)}
						accessibilityLabel='Open calendar'>
						<Image
							source={require('@/assets/icons/calendar.svg')}
							className='size-6'
						/>
					</Pressable>
				}
			/>

			<List
				data={events}
				keyExtractor={(item, index) => String(index)}
				estimatedItemSize={50}
				contentContainerClassName='pb-safe'
				renderItem={renderItem}
				ListHeaderComponent={
					<>
						<View className='w-92vw mx-auto pt-5 gap-3'>
							<View className='p-4 bg-white rounded-xl'>
								<View className='items-center gap-1 flex-row'>
									<Pressable
										onPress={goToPrevMonth}
										accessibilityLabel='Go to previous month'
										className='size-8 rounded-lg bg-weak items-center justify-center'>
										<Image
											source={require('@/assets/icons/chevron-left.svg')}
											className='size-2'
										/>
									</Pressable>

									<View className='flex-1 justify-center gap-1 items-center'>
										<View className='flex-row items-center gap-2'>
											<Pressable
												onPress={() => monthsSheetRef.current?.present()}
												className='py-1 px-4 bg-neutral-100 rounded'>
												<Text className='text-sm' variant='bold'>
													{month}
												</Text>
											</Pressable>
											<Pressable
												onPress={() => yearsSheetRef.current?.present()}
												className='py-1 px-4 bg-neutral-100 rounded'>
												<Text className='text-sm' variant='bold'>
													{year}
												</Text>
											</Pressable>
										</View>
										<Text className='text-xs text-sub'>{formattedDays}</Text>
									</View>

									<Pressable
										onPress={goToNextMonth}
										accessibilityLabel='Go to next month'
										className='size-8 rounded-lg bg-weak items-center justify-center'>
										<Image
											source={require('@/assets/icons/chevron-right.svg')}
											className='size-2'
										/>
									</Pressable>
								</View>

								<CalendarDates
									currentDate={currentDate}
									showDates={showDates}
									setShowDates={setShowDates}
								/>
							</View>

							<View className='bg-white p-4 rounded-t-lg'>
								<Text variant='bold' className='text-sm text-sub'>
									{getMonthDays(currentDate)} Events
								</Text>
							</View>
						</View>
					</>
				}
				ListEmptyComponent={
					isPending ? (
						<View className='w-92vw mx-auto rounded-b-lg justify-center items-center bg-white p-4 pb-6 gap-2'>
							<Spinner />
							<Text className='text-sm text-soft'>Loading events...</Text>
						</View>
					) : events.length === 0 ? (
						<View className='w-92vw mx-auto rounded-b-lg bg-white p-4 gap-4'>
							<View className='rounded-md bg-white border border-soft-200 w-14 mx-auto'>
								<Text className='bg-weak text-center uppercase py-1 px-3 text-xs text-soft'>
									{format(new Date(), 'MMM')}
								</Text>
								<Text className='text-center text-xs py-1'>
									{format(new Date(), 'dd')}
								</Text>
							</View>

							<Text className='text-center text-sm text-soft'>
								You have no upcoming events.
							</Text>
						</View>
					) : null
				}
			/>

			<SelectSheet
				ref={yearsSheetRef}
				value={String(currentDate.getFullYear())}
				onSelect={value =>
					setCurrentDate(new Date(Number(value), currentDate.getMonth(), 1))
				}
				options={years}
				label='Select Year'
			/>
			<SelectSheet
				ref={monthsSheetRef}
				options={months}
				value={String(currentDate.getMonth())}
				onSelect={value =>
					setCurrentDate(new Date(currentDate.getFullYear(), Number(value), 1))
				}
				label='Select Month'
			/>
		</>
	)
}

export default Calendar
