import { formatTime } from '@/lib/date'
import { useAutoPlay, useRepeat } from '@/store/video'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { VideoSlider } from '@/ui/video-slider'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as ScreenOrientation from 'expo-screen-orientation'
import * as React from 'react'
import {
	Dimensions,
	Platform,
	Pressable,
	StatusBar,
	StyleSheet,
	TouchableWithoutFeedback,
} from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import Video, {
	BufferingStrategyType,
	type OnLoadData,
	type OnPlaybackRateChangeData,
	type OnProgressData,
	type OnSeekData,
	type SelectedVideoTrack,
	type VideoRef,
	type VideoTrack,
} from 'react-native-video'
import { VideoSettingsSheet } from './sheets/video-settings-sheet'

type VideoPlayerProps = {
	uri: string
	ref?: React.RefObject<VideoRef | null>
	onVideoLoaded?: (duration: number) => void
	onVideoPlayingChange?: (isPlaying: boolean) => void
	videoIsPlaying?: boolean
	maxAllowedTime?: number
	setVideoDuration?: React.Dispatch<React.SetStateAction<number>>
}

export const VideoPlayer = ({
	uri,
	ref,
	onVideoLoaded,
	onVideoPlayingChange,
	maxAllowedTime,
	setVideoDuration,
}: VideoPlayerProps) => {
	const videoSettingsSheetRef = React.useRef<BottomSheetModal>(null)
	const controlsTimeoutRef = React.useRef<NodeJS.Timeout | number | null>(null)

	const [currentTime, setCurrentTime] = React.useState(0)
	const [duration, setDuration] = React.useState(0)
	const [showControls, setShowControls] = React.useState(true)
	const [isPlaying, setIsPlaying] = React.useState(false)
	const [isMuted, setIsMuted] = React.useState(false)
	const [isLoading, setIsLoading] = React.useState(false)
	const [customFullscreen, setCustomFullscreen] = React.useState(false)
	const [tracks, setTracks] = React.useState<VideoTrack[]>([])
	const [playbackSpeed, setPlaybackSpeed] = React.useState(1)
	const [selectedVideoTrack, setSelectedVideoTrack] = React.useState<
		SelectedVideoTrack | undefined
	>(undefined)
	const [bufferProgress, setBufferProgress] = React.useState(0)
	const [screenDimensions, setScreenDimensions] = React.useState(Dimensions.get('screen'))
	const [landscape, setLandscape] = React.useState(false)

	const repeat = useRepeat()
	const autoPlay = useAutoPlay()

	// Listen for screen dimension changes
	React.useEffect(() => {
		const subscription = Dimensions.addEventListener('change', ({ screen }) => {
			setScreenDimensions(screen)
			setLandscape(screen.width > screen.height)
		})

		return () => subscription?.remove()
	}, [])

	const hideControlsTimer = React.useCallback(() => {
		if (controlsTimeoutRef.current) {
			clearTimeout(controlsTimeoutRef.current)
		}

		setShowControls(true)

		if (isPlaying) {
			controlsTimeoutRef.current = setTimeout(() => {
				setShowControls(false)
			}, 3000)
		}
	}, [isPlaying])

	const togglePlayPause = React.useCallback(() => {
		setIsPlaying(prev => !prev)
		onVideoPlayingChange?.(!isPlaying)
		hideControlsTimer()
	}, [hideControlsTimer, isPlaying, onVideoPlayingChange])

	const onVideoLoadStart = React.useCallback(() => {
		setIsLoading(true)
	}, [])

	const onLoaded = React.useCallback(
		(e: OnLoadData) => {
			setIsLoading(false)
			setDuration(e.duration)
			setVideoDuration?.(e.duration)
			onVideoLoaded?.(e.duration)
			setTracks(e.videoTracks)

			if (autoPlay) {
				setIsPlaying(true)
				ref?.current?.resume()
			}
		},
		[autoPlay, onVideoLoaded, ref, setVideoDuration]
	)

	const onProgress = React.useCallback((e: OnProgressData) => {
		setCurrentTime(e.currentTime)
		setBufferProgress(e.playableDuration)
	}, [])

	const toggleMute = React.useCallback(() => {
		if (!ref?.current) return
		setIsMuted(!isMuted)
		ref.current.setVolume(!isMuted ? 1 : 0)
	}, [isMuted])

	const onSeek = React.useCallback((data: OnSeekData) => {
		setCurrentTime(data.currentTime)
	}, [])

	const toggleFullscreen = React.useCallback(async () => {
		if (!customFullscreen) {
			// Entering custom fullscreen
			setCustomFullscreen(true)
			await ScreenOrientation.unlockAsync()
			if (Platform.OS === 'android') {
				StatusBar.setHidden(true, 'fade')
			}
		} else {
			// Exiting custom fullscreen
			setCustomFullscreen(false)
			await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT)
			if (Platform.OS === 'android') {
				StatusBar.setHidden(false, 'fade')
			}
		}
	}, [customFullscreen])

	// const toggleFullscreen = React.useCallback(() => {
	// 	setFullscreen(prev => !prev)
	// }, [])

	const onVideoSeek = React.useCallback(
		(position: number) => {
			if (!ref?.current) return
			const clampedTime = Math.min(position, maxAllowedTime ?? duration)
			ref.current.seek(clampedTime)
			setCurrentTime(clampedTime)
			hideControlsTimer()
		},
		[hideControlsTimer, maxAllowedTime]
	)

	// const onFullscreenPlayerWillPresent = React.useCallback(async () => {
	// 	await ScreenOrientation.unlockAsync()
	// }, [])

	// const onFullscreenPlayerWillDismiss = React.useCallback(async () => {
	// 	await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT)
	// }, [])

	// const onFullscreenPlayerDidPresent = React.useCallback(() => {
	// 	setFullscreen(true)
	// }, [])

	// const onFullscreenPlayerDidDismiss = React.useCallback(() => {
	// 	setFullscreen(false)
	// }, [])

	const onPlaybackSpeedChange = React.useCallback((e: OnPlaybackRateChangeData) => {
		setPlaybackSpeed(e.playbackRate)
	}, [])

	const onVideoTrackSelect = React.useCallback((e: SelectedVideoTrack) => {
		setSelectedVideoTrack(e)
	}, [])

	const toggleControls = React.useCallback(() => {
		setShowControls(!showControls)
	}, [showControls])

	// Get dynamic styles based on current screen dimensions
	const getFullscreenStyles = React.useCallback(() => {
		return {
			container: {
				position: 'absolute' as const,
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				width: screenDimensions.width,
				height: screenDimensions.height,
				backgroundColor: 'black',
				zIndex: 9999,
				elevation: 9999,
			},
			video: {
				width: screenDimensions.width,
				height: screenDimensions.height,
			},
		}
	}, [screenDimensions])

	// Controls overlay component
	const controlsOverlay = showControls && (
		<Animated.View
			entering={FadeIn}
			exiting={FadeOut}
			className={`absolute bottom-0 left-0 justify-between right-0 p-4 pb-3 bg-black/50 ${
				customFullscreen ? 'h-full p-safe-offset-4' : 'aspect-video'
			} w-full`}>
			<View className='flex-row items-center justify-end'>
				{customFullscreen && (
					<Pressable
						accessibilityLabel='Exit fullscreen'
						hitSlop={5}
						onPress={toggleFullscreen}
						className='size-8 items-center justify-center rounded-full active:bg-white/20 mr-2'>
						<Image
							source={require('@/assets/icons/x-close.svg')}
							className='size-6'
							tintColor='white'
						/>
					</Pressable>
				)}
				<Pressable
					accessibilityLabel='Video settings'
					hitSlop={5}
					disabled={isLoading}
					onPress={() => videoSettingsSheetRef.current?.present()}
					className='size-8 items-center justify-center rounded-full active:bg-white/20'>
					<Image
						source={require('@/assets/icons/settings-line.svg')}
						className='size-6'
						tintColor='white'
					/>
				</Pressable>
			</View>

			{!isLoading ? (
				<Pressable
					onPress={togglePlayPause}
					accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
					hitSlop={10}
					className='size-14 items-center self-center justify-center rounded-full active:bg-white/20'>
					{isPlaying ? (
						<Image
							source={require('@/assets/icons/pause.svg')}
							className='size-10'
							tintColor='#fff'
						/>
					) : (
						<Image
							source={require('@/assets/icons/play.svg')}
							className='size-10'
							tintColor='#fff'
						/>
					)}
				</Pressable>
			) : (
				<View className='size-14 items-center self-center justify-center rounded-full active:bg-white/20'>
					<Spinner color='white' size='large' />
				</View>
			)}

			<View className='gap-0.5'>
				<VideoSlider
					disabled={isLoading}
					duration={duration}
					currentTime={currentTime}
					bufferProgress={bufferProgress}
					onSeek={onVideoSeek}
					onTapEnd={hideControlsTimer}
					onDragEnd={hideControlsTimer}
					className={landscape ? 'w-full' : ''}
				/>

				<View className='flex-row items-center justify-between'>
					<View className='flex-row items-center gap-1'>
						<Text className='text-white text-sm'>{formatTime(currentTime)}</Text>
						<Text variant='bold' className='text-white text-sm'>
							/ {formatTime(duration)}
						</Text>
					</View>

					<View className='flex-row items-center gap-1'>
						<Pressable
							onPress={toggleMute}
							accessibilityLabel='Toggle mute'
							hitSlop={5}
							className='size-8 items-center justify-center rounded-full active:bg-white/20'>
							{isMuted ? (
								<Image
									source={require('@/assets/icons/volume-cross.svg')}
									className='size-5'
									tintColor='#fff'
								/>
							) : (
								<Image
									source={require('@/assets/icons/volume.svg')}
									className='size-5'
									tintColor='#fff'
								/>
							)}
						</Pressable>

						<Pressable
							accessibilityLabel='Enter custom fullscreen'
							disabled={isLoading}
							hitSlop={5}
							onPress={toggleFullscreen}
							className='size-8 items-center justify-center rounded-full active:bg-white/20'>
							{!customFullscreen ? (
								<Image
									source={require('@/assets/icons/fullscreen.svg')}
									className='size-5'
									tintColor='white'
								/>
							) : (
								<Image
									source={require('@/assets/icons/quit-fullscreen.svg')}
									className='size-5'
									tintColor='white'
								/>
							)}
						</Pressable>
					</View>
				</View>
			</View>
		</Animated.View>
	)

	const fullscreenStyles = getFullscreenStyles()

	return (
		<TouchableWithoutFeedback onPress={toggleControls}>
			<View style={customFullscreen ? fullscreenStyles.container : styles.normalContainer}>
				<Video
					source={{ uri }}
					muted={false}
					showNotificationControls={true}
					paused={!isPlaying}
					ref={ref}
					controls={false}
					repeat={repeat}
					onLoadStart={onVideoLoadStart}
					onLoad={onLoaded}
					rate={playbackSpeed}
					onProgress={onProgress}
					// fullscreen={customFullscreen}
					resizeMode={customFullscreen ? 'contain' : 'cover'}
					// onFullscreenPlayerWillPresent={onFullscreenPlayerWillPresent}
					// onFullscreenPlayerWillDismiss={onFullscreenPlayerWillDismiss}
					// onFullscreenPlayerDidPresent={onFullscreenPlayerDidPresent}
					// onFullscreenPlayerDidDismiss={onFullscreenPlayerDidDismiss}
					onSeek={onSeek}
					controlsStyles={{
						hideSettingButton: true,
					}}
					progressUpdateInterval={1000}
					preventsDisplaySleepDuringVideoPlayback={true}
					renderLoader={() => (
						<View className='flex items-center justify-center w-full h-full'>
							<Spinner size='large' />
						</View>
					)}
					bufferingStrategy={BufferingStrategyType.DEFAULT}
					onPlaybackRateChange={onPlaybackSpeedChange}
					className={customFullscreen ? '' : 'aspect-video w-full'}
					playInBackground={true}
					selectedVideoTrack={selectedVideoTrack}
					style={customFullscreen ? fullscreenStyles.video : styles.normalVideo}
				/>
				{controlsOverlay}

				<VideoSettingsSheet
					ref={videoSettingsSheetRef}
					onPlaybackSpeedChange={onPlaybackSpeedChange}
					selectedPlaybackSpeed={playbackSpeed}
					onVideoTrackSelect={onVideoTrackSelect}
					selectedVideoTrack={selectedVideoTrack}
					tracks={tracks}
				/>
			</View>
		</TouchableWithoutFeedback>
	)
}

const styles = StyleSheet.create({
	normalContainer: {
		// Normal container styles
	},
	normalVideo: {
		width: '100%',
		aspectRatio: 16 / 9,
	},
})
