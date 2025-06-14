import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { Pressable } from 'react-native'
import type { OnPlaybackRateChangeData } from 'react-native-video'

const SNAP_POINT = ['70%']

const speeds = [
	{ label: '0.5x', value: 0.5 },
	{ label: 'Normal', value: 1 },
	{ label: '1.25x', value: 1.25 },
	{ label: '1.5x', value: 1.5 },
	{ label: '2x', value: 2 },
	{ label: '2.5x', value: 2.5 },
	{ label: '3x', value: 3 },
]

type VideoPlaybackSheetProps = {
	onPlaybackSpeedChange: (e: OnPlaybackRateChangeData) => void
	selectedPlaybackSpeed: number
}

export const VideoPlaybackSheet = React.forwardRef<BottomSheetModal, VideoPlaybackSheetProps>(
	(props, ref) => {
		return (
			<BottomSheet ref={ref} snapPoints={SNAP_POINT} className='gap-4'>
				<Text variant='bold' className='text-xl w-5/6 text-surface'>
					Playback Speed
				</Text>

				<View className='mt-4'>
					{speeds.map((speed, index) => (
						<Pressable
							// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
							key={index}
							onPress={() =>
								props.onPlaybackSpeedChange({ playbackRate: speed.value })
							}
							className={`flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3 ${
								speed.value === props.selectedPlaybackSpeed ? 'bg-primary-100' : ''
							}`}>
							<View className='flex-row items-center gap-2'>
								<Text>{speed.label}</Text>
								{/* <Text>-</Text>
								<Text className='text-soft'>{speed.value}</Text> */}
							</View>
							<View className='flex-row items-center gap-2'>
								{speed.value === props.selectedPlaybackSpeed && (
									<IconImage
										source={require('@/assets/icons/check-circle.svg')}
										className='size-5'
									/>
								)}
							</View>
						</Pressable>
					))}
				</View>

				<View className='mt-4 border-t border-t-gray-300 pt-4'>
					<Text className='text-soft text-sm w-5/6'>
						NOTE: This selection only affects this video.
					</Text>
				</View>
			</BottomSheet>
		)
	}
)
