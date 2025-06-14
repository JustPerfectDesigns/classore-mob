import { formatTime } from '@/lib/date'
import { useIsModalOpen } from '@/store/modal'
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
	BackHandler,
	Dimensions,
	Platform,
	Pressable,
	StatusBar,
	StyleSheet,
	TouchableWithoutFeedback,
} from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Video, {
	BufferingStrategyType,
	type OnLoadData,
	type OnPictureInPictureStatusChangedData,
	type OnPlaybackRateChangeData,
	type OnProgressData,
	type OnSeekData,
	type SelectedVideoTrack,
	type VideoMetadata,
	type VideoRef,
	type VideoTrack,
} from 'react-native-video'
import { VideoSettingsSheet } from './sheets/video-settings-sheet'

type VideoPlayerProps = {
	uri: string
	ref?: React.RefObject<VideoRef | null>
	onVideoPlayingChange?: (isPlaying: boolean) => void
	videoIsPlaying?: boolean
	maxAllowedTime?: number
	onFullscreenChange?: (isFullscreen: boolean) => void
	onVideoProgressChange?: ({ progress, duration }: { progress: number; duration: number }) => void
	metadata?: VideoMetadata
}

export const VideoPlayer = ({
	uri,
	ref,
	onVideoPlayingChange,
	maxAllowedTime,
	onFullscreenChange,
	onVideoProgressChange,
	metadata,
}: VideoPlayerProps) => {
	const { top, left, right, bottom } = useSafeAreaInsets()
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
	const [isPiPModeActive, setIsPiPModeActive] = React.useState(false)

	const repeat = useRepeat()
	const autoPlay = useAutoPlay()
	const isModalOpen = useIsModalOpen()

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
			setTracks(e.videoTracks)

			if (maxAllowedTime && maxAllowedTime !== 100 && ref?.current) {
				const currentProgress = (maxAllowedTime / 100) * e.duration

				// Pause the video first to prevent playback during seeking
				setIsPlaying(false)

				setTimeout(() => {
					ref.current?.seek(currentProgress)
					setCurrentTime(currentProgress)

					// Resume playing after seek completes if autoPlay is enabled
					if (autoPlay) {
						setTimeout(() => {
							setIsPlaying(true)
						}, 200)
					}
				}, 50)
			} else if (autoPlay) {
				setIsPlaying(true)
			}
		},
		[autoPlay, maxAllowedTime, ref]
	)

	const onProgress = React.useCallback((e: OnProgressData) => {
		setCurrentTime(e.currentTime)
		setBufferProgress(e.playableDuration)
		onVideoProgressChange?.({
			progress: e.currentTime,
			duration: e.seekableDuration,
		})
	}, [])

	const toggleMute = React.useCallback(() => {
		if (!ref?.current) return
		setIsMuted(!isMuted)
		ref.current.setVolume(!isMuted ? 1 : 0)
	}, [isMuted])

	const onSeek = React.useCallback((data: OnSeekData) => {
		setCurrentTime(data.currentTime)
	}, [])

	const [isOrientationChanging, setIsOrientationChanging] = React.useState(false)

	const toggleFullscreen = React.useCallback(async () => {
		try {
			setIsOrientationChanging(true)

			if (!customFullscreen) {
				// Entering custom fullscreen
				onFullscreenChange?.(true)
				// Auto rotate to landscape when entering fullscreen
				await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_LEFT)
				if (Platform.OS === 'android') {
					StatusBar.setHidden(true, 'fade')
				}
				setCustomFullscreen(true)
			} else {
				// Exiting custom fullscreen
				onFullscreenChange?.(false)
				// Return to portrait when exiting fullscreen
				await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
				if (Platform.OS === 'android') {
					StatusBar.setHidden(false, 'fade')
				}
				setCustomFullscreen(false)
			}
		} catch (error) {
			console.error('Error toggling fullscreen:', error)
		} finally {
			setIsOrientationChanging(false)
		}
	}, [customFullscreen, onFullscreenChange])

	const onVideoSeek = React.useCallback(
		(position: number) => {
			if (!ref?.current) return
			const maxPosition = maxAllowedTime ? (maxAllowedTime / 100) * duration : duration
			const clampedTime = Math.min(position, maxPosition)
			ref.current.seek(clampedTime)
			setCurrentTime(clampedTime)
			hideControlsTimer()
		},
		[hideControlsTimer, maxAllowedTime, duration, ref]
	)

	const onPlaybackSpeedChange = React.useCallback((e: OnPlaybackRateChangeData) => {
		setPlaybackSpeed(e.playbackRate)
	}, [])

	const onVideoTrackSelect = React.useCallback((e: SelectedVideoTrack) => {
		setSelectedVideoTrack(e)
	}, [])

	const toggleControls = React.useCallback(() => {
		setShowControls(!showControls)
	}, [showControls])

	const onPictureInPictureStatusChanged = React.useCallback(
		(data: OnPictureInPictureStatusChangedData) => {
			setIsPiPModeActive(data.isActive)

			if (data.isActive) {
				setShowControls(false)
				if (controlsTimeoutRef.current) {
					clearTimeout(controlsTimeoutRef.current)
				}
				if (!isPlaying) {
					setIsPlaying(true)
				}
			} else {
				setShowControls(true)
				hideControlsTimer()
			}
		},
		[hideControlsTimer, isPlaying]
	)

	const togglePiPMode = React.useCallback(() => {
		if (!ref?.current) return
		ref.current.enterPictureInPicture()
	}, [ref])

	const onPipModeRestore = React.useCallback(() => {
		setIsPiPModeActive(false)

		ref?.current?.restoreUserInterfaceForPictureInPictureStopCompleted(isPiPModeActive)
	}, [])

	const onEnd = React.useCallback(() => {
		setIsPlaying(false)
	}, [])

	// Handle hardware back press on Android
	React.useEffect(() => {
		const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
			if (customFullscreen) {
				toggleFullscreen()
				return true
			}
			return false
		})

		return () => backHandler.remove()
	}, [customFullscreen, toggleFullscreen])

	// Reset orientation when component unmounts
	React.useEffect(() => {
		return () => {
			// Reset to portrait orientation when component unmounts
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT).catch(() => {
				// Ignore errors during cleanup
			})
		}
	}, [])

	// Get dynamic styles based on current screen dimensions
	const getFullscreenStyles = React.useCallback(() => {
		return {
			container: {
				position: 'absolute' as const,
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				width: screenDimensions.width - bottom,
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
			className={`absolute bottom-0 left-0 justify-between right-0 pb-2 bg-black/50 ${
				customFullscreen ? 'h-full w-92vw py-safe mx-auto' : 'aspect-video'
			} w-full`}>
			<View
				className={`flex-row items-center justify-end ${
					customFullscreen ? 'px-4' : 'p-4'
				}`}>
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
					className='size-16 items-center self-center justify-center rounded-full active:bg-white/20'>
					{isPlaying ? (
						<Image
							source={require('@/assets/icons/pause.svg')}
							className='size-12'
							tintColor='#fff'
						/>
					) : (
						<Image
							source={require('@/assets/icons/play.svg')}
							className='size-12'
							tintColor='#fff'
						/>
					)}
				</Pressable>
			) : (
				<View className='size-14 items-center self-center justify-center rounded-full active:bg-white/20'>
					<Spinner color='white' size='large' />
				</View>
			)}

			<View className={`${customFullscreen ? 'pb-4' : ''} px-4 w-full`}>
				<VideoSlider
					disabled={isLoading}
					duration={duration}
					currentTime={currentTime}
					bufferProgress={bufferProgress}
					onSeek={onVideoSeek}
					onTapEnd={hideControlsTimer}
					onDragEnd={hideControlsTimer}
					maxSeekPosition={maxAllowedTime ? (maxAllowedTime / 100) * duration : undefined}
					width={landscape ? screenDimensions.width - 90 : undefined}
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
							className='size-10 items-center justify-center rounded-full active:bg-white/20'>
							{isMuted ? (
								<Image
									source={require('@/assets/icons/volume-cross.svg')}
									className='size-6'
									tintColor='#fff'
								/>
							) : (
								<Image
									source={require('@/assets/icons/volume.svg')}
									className='size-6'
									tintColor='#fff'
								/>
							)}
						</Pressable>

						{!customFullscreen && (
							<Pressable
								onPress={togglePiPMode}
								accessibilityLabel='Toggle picture-in-picture mode'
								hitSlop={5}
								className='size-10 items-center justify-center rounded-full active:bg-white/20'>
								{isPiPModeActive ? (
									<Image
										source={require('@/assets/icons/quit-pip.svg')}
										className='size-6'
									/>
								) : (
									<Image
										source={require('@/assets/icons/to-pip.svg')}
										className='size-6'
									/>
								)}
							</Pressable>
						)}

						<Pressable
							accessibilityLabel='Enter custom fullscreen'
							disabled={isLoading}
							hitSlop={5}
							onPress={toggleFullscreen}
							className='size-10 items-center justify-center rounded-full active:bg-white/20'>
							{!customFullscreen ? (
								<Image
									source={require('@/assets/icons/fullscreen.svg')}
									className='size-6'
									tintColor='white'
								/>
							) : (
								<Image
									source={require('@/assets/icons/quit-fullscreen.svg')}
									className='size-6'
									tintColor='white'
								/>
							)}
						</Pressable>
					</View>
				</View>
			</View>
		</Animated.View>
	)

	React.useEffect(() => {
		if (!isPlaying) return
		togglePlayPause()
	}, [isModalOpen])

	const fullscreenStyles = getFullscreenStyles()

	return (
		<TouchableWithoutFeedback onPress={toggleControls}>
			<View style={customFullscreen ? fullscreenStyles.container : styles.normalContainer}>
				<Video
					source={{ uri, metadata }}
					muted={isMuted}
					showNotificationControls={true}
					paused={!isPlaying}
					ref={ref}
					controls={false}
					audioOutput='earpiece'
					repeat={repeat}
					onLoadStart={onVideoLoadStart}
					onLoad={onLoaded}
					rate={playbackSpeed}
					onPictureInPictureStatusChanged={onPictureInPictureStatusChanged}
					onRestoreUserInterfaceForPictureInPictureStop={onPipModeRestore}
					onEnd={onEnd}
					onProgress={onProgress}
					resizeMode={customFullscreen ? 'contain' : 'cover'}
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
