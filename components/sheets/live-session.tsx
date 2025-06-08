import { capitalize } from '@/lib/string'
import type { EventsResp } from '@/services/queries/others'
import { colors } from '@/theme/colors'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { format } from 'date-fns'
import { useRouter } from 'expo-router'
import * as React from 'react'

const SNAP_POINT = ['42%']
type LiveSessionSheetProps = {
	event: EventsResp[number]['events'][number] & {
		is_live?: boolean
	}
}

export const LiveSessionSheet = React.forwardRef<
	BottomSheetModal,
	LiveSessionSheetProps
>(({ event }, ref) => {
	const router = useRouter()

	return (
		<BottomSheet snapPoints={SNAP_POINT} ref={ref} stackBehavior='replace' className='gap-4'>
			<View className='flex-row items-center justify-between gap-1'>
				<Text variant='bold' className='text-xl text-surface'>
					Live Session
				</Text>
				<View className='py-1 px-3 flex-row gap-1 items-center bg-error rounded-full'>
					<View className='size-1 bg-white rounded-full' />
					<Text variant='medium' className='text-xs text-white'>
						Live
					</Text>
				</View>
			</View>

			<View className='p-4 gap-4 rounded-lg bg-weak py-6 px-4'>
				<Text className='text-sm'>
					Classore {capitalize(event.sub_category.name)} {capitalize(event.subject.name)}{' '}
					Live Event
				</Text>

				<View className='gap-4'>
					<View className='flex-row items-center gap-3'>
						<IconImage
							source={require('@/assets/icons/calendar.svg')}
							className='size-5'
							tintColor={colors.soft}
						/>
						<Text className='text-soft text-sm'>
							{format(event.date, 'MMMM do, yyyy')}
						</Text>
					</View>
					<View className='flex-row items-center gap-3'>
						<IconImage
							source={require('@/assets/icons/timer-2-line.svg')}
							className='size-5'
							tintColor={colors.soft}
						/>
						<Text className='text-soft text-sm'>
							{format(new Date(0, 0, 0, event.start_hour), 'h a')} -{' '}
							{format(new Date(0, 0, 0, event.end_hour), 'h a')}
						</Text>
					</View>
					<View className='flex-row items-center gap-3'>
						<IconImage
							source={require('@/assets/icons/link.svg')}
							className='size-5'
							tintColor={colors.soft}
						/>
						<Text className='text-link text-sm'>
							https://meet.google.com/bhz-czza-bjr
						</Text>
					</View>
				</View>
			</View>

			<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
				<Button
					// @ts-expect-error
					onPress={() => ref?.current?.dismiss()}
					variant='outline'
					className='flex-1'>
					Copy Link
				</Button>
				<Button className='flex-1'>Join Live Session</Button>
			</View>
		</BottomSheet>
	)
})
