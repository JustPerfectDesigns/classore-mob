import { capitalize } from '@/lib/string'
import type { EventsResp } from '@/services/queries/others'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { format, isEqual, startOfDay } from 'date-fns'
import * as React from 'react'
import Animated, { Easing, FadeIn } from 'react-native-reanimated'
import { twMerge } from 'tailwind-merge'

type EventProps = {
	className?: string
	event: EventsResp[number]['events'][number] & {
		is_live?: boolean
	}
}

const normalizeToday = startOfDay(new Date())

export const Event = ({ className, event }: EventProps) => {
	const sheetRef = React.useRef<BottomSheetModal>(null)

	// Normalize dates to the start of the day
	const normalizedEventDate = startOfDay(event.date)
	const isSameDate = isEqual(normalizeToday, normalizedEventDate)

	const openSheet = () => sheetRef.current?.present()

	return (
		<>
			<Animated.View
				entering={FadeIn.duration(1000).easing(Easing.inOut(Easing.quad))}
				className={twMerge(
					`flex-row items-start gap-3 border-b border-b-soft-200 p-3 ${!event.is_active ? 'opacity-50' : ''}`,
					className
				)}>
				<View
					className={`rounded-md bg-white ${isSameDate ? 'border border-secondary-200' : 'border border-soft-200'}`}>
					<Text
						variant='medium'
						className={`uppercase items-center justify-center text-center py-1 px-3 text-xs ${isSameDate ? 'text-secondary-300 bg-[#FEF2EB]' : 'text-soft bg-weak'}`}>
						{format(event.date, 'MMM')}
					</Text>
					<Text className='text-center text-xs py-1'>
						{format(event.date, 'dd')}
					</Text>
				</View>

				<View className='flex-1 gap-3'>
					<View className='gap-1'>
						<View className='flex-row items-center gap-2 justify-between'>
							<Text
								numberOfLines={1}
								ellipsizeMode='tail'
								className='text-sm text-sub'
								variant='medium'>
								Classore {capitalize(event.sub_category.name)}{' '}
								{capitalize(event.subject.name)} Live Event
							</Text>

							{event.is_live && event.is_active ? (
								<View className='py-0.5 px-2 flex-row gap-1 items-center bg-error rounded-full'>
									<View className='size-1 bg-white rounded-full' />
									<Text variant='medium' className='text-[10px] text-white'>
										Live
									</Text>
								</View>
							) : null}
						</View>
						<View className='flex-row gap-1.5'>
							<Text className='text-xs text-soft'>
								{format(new Date(0, 0, 0, event.start_hour), 'h a')} -{' '}
								{format(new Date(0, 0, 0, event.end_hour), 'h a')}
							</Text>
							<Text className='text-xs text-soft'>|</Text>
							<Text className='text-xs text-soft'>
								{format(event.date, 'EEEE')}
							</Text>
						</View>
					</View>

					{event.is_live && event.is_active ? (
						<View className='flex-row items-center gap-2'>
							<Button
								variant='outline'
								className='py-1.5'
								textClassName='text-sm'>
								Copy Link
							</Button>
							<Button
								onPress={openSheet}
								className='py-2'
								textClassName='text-sm font-geist-medium'>
								Join Live Session
							</Button>
						</View>
					) : null}
				</View>
			</Animated.View>

			{/* <LiveSessionSheet event={event} ref={sheetRef} /> */}
		</>
	)
}
