import { PLACEHOLDER_DATA } from '@/constants/config'
import { useGetUpcomingEventsQuery } from '@/services/queries/others'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import { format } from 'date-fns'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'
import { EmptyScreen } from './empty-screen'
import { Event } from './event'
import { SectionHeader } from './section-header'
import { EventSkeleton } from './skeletons/event-skeleton'

const now = new Date()

export const UpcomingEvents = () => {
	const router = useRouter()
	const { data, isPending } = useGetUpcomingEventsQuery({
		timeline: 'THIS_MONTH',
	})
	const events = data
		? data
				?.flatMap(event => event.events)
				.filter(event => event.is_active)
				.filter(
					event => format(event.date, 'yyyy-MM-dd') >= format(now, 'yyyy-MM-dd')
				)
				.slice(0, 5)
		: []

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<(typeof events)[number]>) => (
			<Event event={item} />
		),
		[]
	)

	const renderSkeleton = React.useCallback(() => <EventSkeleton />, [])

	return (
		<View className='gap-4'>
			<SectionHeader
				title='Upcoming Events'
				icon={require('@/assets/icons/calendar.svg')}
				onPress={() => router.navigate('/dashboard/(home)/calendar')}
			/>

			<List
				scrollEnabled={false}
				initialNumToRender={4}
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : events}
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='w-92vw mx-auto rounded-t-xl bg-white'
				renderItem={isPending ? renderSkeleton : renderItem}
				ListEmptyComponent={
					<EmptyScreen
						illustration={
							<View className='rounded-md bg-white border border-soft-200 w-14 mx-auo'>
								<Text className='bg-weak text-center uppercase py-1 px-3 text-xs text-soft'>
									{format(new Date(), 'MMM')}
								</Text>
								<Text className='text-center text-xs py-1'>
									{format(new Date(), 'dd')}
								</Text>
							</View>
						}
						subtitle='You have no upcoming events'
					/>
				}
				ListFooterComponentClassName='rounded-b-xl overflow-hidden bg-white p-4'
				ListFooterComponent={
					events.length ? (
						<Pressable
							className='self-center'
							onPress={() => router.navigate('/dashboard/(home)/calendar')}>
							<Text className='text-sm text-primary-300'>View Calendar</Text>
						</Pressable>
					) : null
				}
			/>
		</View>
	)
}
