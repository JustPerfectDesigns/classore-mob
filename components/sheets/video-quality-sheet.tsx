import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { Pressable } from 'react-native'
import {
	type SelectedVideoTrack,
	SelectedVideoTrackType,
	type VideoTrack,
} from 'react-native-video'

const SNAP_POINT = ['48%']

type VideoSettingsSheetProps = {
	tracks: VideoTrack[]
	onVideoTrackSelect?: (e: SelectedVideoTrack) => void
	selectedVideoTrack?: SelectedVideoTrack | undefined
}

export const VideoQualitySheet = React.forwardRef<BottomSheetModal, VideoSettingsSheetProps>(
	(props, ref) => {
		return (
			<BottomSheet ref={ref} snapPoints={SNAP_POINT} className='gap-4'>
				<Text variant='bold' className='text-xl w-5/6 text-surface'>
					Video Quality
				</Text>

				<View className='mt-4'>
					{props?.tracks?.length &&
						props.tracks.map((track, index) => (
							<Pressable
								// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
								key={index}
								onPress={() =>
									props.onVideoTrackSelect?.({
										type: SelectedVideoTrackType.RESOLUTION,
										value: track.height,
									})
								}
								className={`flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3 ${
									props.selectedVideoTrack?.value === track.height
										? 'bg-primary-100'
										: ''
								}`}>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/clapperboard.svg')}
										className='size-6'
									/>
									<Text>{track.height}p</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									{props.selectedVideoTrack?.value === track.height && (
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
