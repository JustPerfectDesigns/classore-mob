import { useAutoPlay, useRepeat, useSetAutoPlay, useSetRepeat } from '@/store/video'
import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { Pressable } from 'react-native'
import type { OnPlaybackRateChangeData } from 'react-native-video'
import { VideoSwitch } from '../video-switch'
import { VideoPlaybackSheet } from './video-playback-sheet'

type VideoSettingsSheetProps = {
	// tracks: VideoTrack[]
	onPlaybackSpeedChange: (e: OnPlaybackRateChangeData) => void
	selectedPlaybackSpeed: number
	isFullScreen?: boolean
	// onVideoTrackSelect?: (e: SelectedVideoTrack) => void
	// selectedVideoTrack?: SelectedVideoTrack | undefined
}

export const VideoSettingsSheet = React.forwardRef<BottomSheetModal, VideoSettingsSheetProps>(
	(props, ref) => {
		const SNAP_POINT = React.useMemo(() => {
			if (props.isFullScreen) {
				return ['95%']
			}
			return ['40%']
		}, [props.isFullScreen])

		const setRepeat = useSetRepeat()
		const repeat = useRepeat()
		const setAutoPlay = useSetAutoPlay()
		const autoPlay = useAutoPlay()
		// const videoQualitySheetRef = React.useRef<BottomSheetModal>(null)
		const videoPlaybackSheetRef = React.useRef<BottomSheetModal>(null)

		const onToggleRepeat = () => {
			setRepeat(!repeat)
		}

		const onToggleAutoPlay = () => {
			setAutoPlay(!autoPlay)
		}

		return (
			<BottomSheet
				ref={ref}
				stackBehavior='replace'
				snapPoints={SNAP_POINT}
				className='gap-4'>
				<Text variant='bold' className='text-xl w-5/6 text-surface'>
					Video Settings
				</Text>

				<View>
					<View className='flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3'>
						<View className='flex-row items-center gap-2'>
							<IconImage
								source={require('@/assets/icons/autoplay.svg')}
								className='size-6'
							/>
							<Text>Auto Play</Text>
						</View>

						<VideoSwitch enabled={autoPlay} onToggle={onToggleAutoPlay} />
					</View>
					{/* {IS_ANDROID && (
						<Pressable
							onPress={() => videoQualitySheetRef.current?.present()}
							className='flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3'>
							<View className='flex-row items-center gap-2'>
								<IconImage
									source={require('@/assets/icons/playlist.svg')}
									className='size-6'
								/>
								<Text>Quality</Text>
							</View>
							<View className='flex-row items-center gap-2'>
								<Text className='text-soft'>
									{props.selectedVideoTrack
										? `${props.selectedVideoTrack.value}p`
										: 'Auto'}
								</Text>
								<IconImage
									source={require('@/assets/icons/chevron-right.svg')}
									className='size-3'
								/>
							</View>
						</Pressable>
					)} */}

					<Pressable
						onPress={() => videoPlaybackSheetRef.current?.present()}
						className='flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3'>
						<View className='flex-row items-center gap-2'>
							<IconImage
								source={require('@/assets/icons/playback-speed.svg')}
								className='size-6'
							/>
							<Text>Playback Speed</Text>
						</View>

						<View className='flex-row items-center gap-2'>
							<Text className='text-soft'>
								{props.selectedPlaybackSpeed === 1 ||
								props.selectedPlaybackSpeed === 0
									? 'Normal'
									: `${props.selectedPlaybackSpeed}x`}
							</Text>
							<IconImage
								source={require('@/assets/icons/chevron-right.svg')}
								className='size-3'
							/>
						</View>
					</Pressable>

					<View className='flex-row active:bg-gray-100 rounded-lg items-center px-3 py-4 justify-between gap-3'>
						<View className='flex-row items-center gap-2'>
							<IconImage
								source={require('@/assets/icons/loop.svg')}
								className='size-6'
							/>
							<Text>Loop</Text>
						</View>

						<VideoSwitch enabled={repeat} onToggle={onToggleRepeat} />
					</View>
				</View>

				{/* <VideoQualitySheet
				ref={videoQualitySheetRef}
				onVideoTrackSelect={props.onVideoTrackSelect}
				selectedVideoTrack={props.selectedVideoTrack}
				tracks={props.tracks}
			/>
			 */}
				<VideoPlaybackSheet
					ref={videoPlaybackSheetRef}
					onPlaybackSpeedChange={props.onPlaybackSpeedChange}
					selectedPlaybackSpeed={props.selectedPlaybackSpeed}
				/>
			</BottomSheet>
		)
	}
)
