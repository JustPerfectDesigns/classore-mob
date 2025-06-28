import * as React from 'react'
import 'react-native-gesture-handler'

import { IS_ANDROID } from '@/constants/platform'
import { formatTime } from '@/lib/date'
import { useIsModalOpen } from '@/store/modal'
import { useAutoPlay, useRepeat } from '@/store/video'
import { IconImage } from '@/ui/image'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { VideoSlider } from '@/ui/video-slider'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as ScreenOrientation from 'expo-screen-orientation'
import { BackHandler, Pressable, StatusBar, TouchableWithoutFeedback, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import type {
	OnBufferData,
	OnLoadData,
	OnPlaybackRateChangeData,
	OnProgressData,
	OnSeekData,
	OnVideoErrorData,
	ReactVideoPoster,
	VideoMetadata,
	VideoRef,
} from 'react-native-video'
import Video, { BufferingStrategyType } from 'react-native-video'
import { VideoSettingsSheet } from './sheets/video-settings-sheet'

type VideoPlayProps = {
	isFullScreen?: boolean
	setIsFullScreen?: React.Dispatch<React.SetStateAction<boolean>>
	maxAllowedTime?: number
	onVideoPlayingChange?: (isPlaying: boolean) => void
	onVideoProgressChange?: (progress: { progress: number; duration: number }) => void
	ref?: React.RefObject<VideoRef | null>
	metadata?: VideoMetadata
	uri: string
	poster?: ReactVideoPoster
}

export const VideoPlayer = ({
	isFullScreen,
	setIsFullScreen,
	maxAllowedTime,
	onVideoPlayingChange,
	onVideoProgressChange,
	ref,
	metadata,
	uri,
	poster,
}: VideoPlayProps) => {
	const [isPlaying, setIsPlaying] = React.useState(false)
	const [showControls, setShowControls] = React.useState(true)
	const [currentTime, setCurrentTime] = React.useState(0)
	const [duration, setDuration] = React.useState(0)
	const [isMuted, setIsMuted] = React.useState(false)
	const [isLoading, setIsLoading] = React.useState(false)
	const [bufferProgress, setBufferProgress] = React.useState(0)
	const [error, setError] = React.useState<string>('')
	const [buffering, setBuffering] = React.useState(false)
	// const [isPiPModeActive, setIsPiPModeActive] = React.useState(false)

	const repeat = useRepeat()
	const autoPlay = useAutoPlay()
	const isModalOpen = useIsModalOpen()
	const [playbackSpeed, setPlaybackSpeed] = React.useState(1)

	const controlsTimeoutRef = React.useRef<NodeJS.Timeout | number | null>(null)
	const videoSettingsSheetRef = React.useRef<BottomSheetModal>(null)

	const toggleControls = React.useCallback(() => {
		setShowControls(!showControls)
	}, [showControls])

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

	const onLoaded = React.useCallback(
		(e: OnLoadData) => {
			setIsLoading(false)
			setDuration(e.duration)
			// setTracks(e.videoTracks)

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

	const onVideoLoadStart = React.useCallback(() => {
		setIsLoading(true)
	}, [])

	const onProgress = React.useCallback(
		(e: OnProgressData) => {
			setCurrentTime(e.currentTime)
			setBufferProgress(e.playableDuration)
			onVideoProgressChange?.({
				progress: e.currentTime,
				duration: e.seekableDuration,
			})
		},
		[onVideoProgressChange]
	)

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const toggleMute = React.useCallback(() => {
		if (!ref?.current) return
		setIsMuted(!isMuted)
		ref.current.setVolume(!isMuted ? 1.0 : 0.0)
	}, [isMuted])

	const onSeek = React.useCallback((data: OnSeekData) => {
		setCurrentTime(data.currentTime)
	}, [])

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

	const onBuffer = React.useCallback((data: OnBufferData) => {
		setBuffering(data.isBuffering)
	}, [])

	// const togglePiPMode = React.useCallback(() => {
	// 	if (!ref?.current) return
	// 	ref.current.enterPictureInPicture()
	// }, [ref])

	// const onPipModeRestore = React.useCallback(() => {
	// 	setIsPiPModeActive(false)

	// 	ref?.current?.restoreUserInterfaceForPictureInPictureStopCompleted(isPiPModeActive)
	// }, [])

	// const onPictureInPictureStatusChanged = React.useCallback(
	// 	(data: OnPictureInPictureStatusChangedData) => {
	// 		setIsPiPModeActive(data.isActive)

	// 		if (data.isActive) {
	// 			setShowControls(false)
	// 			if (controlsTimeoutRef.current) {
	// 				clearTimeout(controlsTimeoutRef.current)
	// 			}
	// 			if (!isPlaying) {
	// 				setIsPlaying(true)
	// 			}
	// 		} else {
	// 			setShowControls(true)
	// 			hideControlsTimer()
	// 		}
	// 	},
	// 	[hideControlsTimer, isPlaying]
	// )

	const onPlaybackSpeedChange = React.useCallback((e: OnPlaybackRateChangeData) => {
		setPlaybackSpeed(e.playbackRate)
	}, [])

	// const onEnd = React.useCallback(() => {
	// 	setIsPlaying(false)
	// 	setPlayEnd(true)
	// }, [])

	const onError = React.useCallback((e: OnVideoErrorData) => {
		if (e.error?.error) {
			setError(e.error.error)
		}
	}, [])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (!isPlaying || !isModalOpen) return
		togglePlayPause()
	}, [isModalOpen, isPlaying])

	React.useEffect(() => {
		if (isFullScreen) {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_RIGHT)
			if (IS_ANDROID) {
				StatusBar.setHidden(true, 'fade')
			}
			return
		}

		if (!isFullScreen) {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
			if (IS_ANDROID) {
				StatusBar.setHidden(false, 'fade')
			}
		}

		return () => {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
			if (IS_ANDROID) {
				StatusBar.setHidden(false, 'fade')
			}
		}
	}, [isFullScreen])

	React.useEffect(() => {
		const sub = BackHandler.addEventListener('hardwareBackPress', () => {
			if (isFullScreen) {
				setIsFullScreen?.(false)
				return true
			}
			return false
		})
		return () => {
			sub.remove()
		}
	}, [isFullScreen, setIsFullScreen])

	if (error) {
		return (
			<View className='w-full aspect-video items-center justify-center gap-4 bg-surface'>
				<IconImage
					source={require('@/assets/icons/video-x-close.svg')}
					className='size-8'
					tintColor='#fff'
				/>
				<Text className='ext-xs text-white'>Error playing video. Please try again</Text>

				{__DEV__ ? <Text className='text-xs text-white'>{error}</Text> : null}
			</View>
		)
	}
	// if (!isPlaying) {
	// 	return (
	// 		<View className='w-full aspect-video px-6 items-center justify-center gap-4 bg-surface/20'>
	// 			<IconImage
	// 				source={require('@/assets/icons/pause.svg')}
	// 				className='size-8'
	// 				tintColor='#fff'
	// 			/>
	// 			<Text className='ext-xs text-white'>Video Ended.</Text>

	// 			<View className='flex-row items-center justify-between gap-2'>
	// 				<Button className='flex-1' variant='ghost'>
	// 					Repeat video
	// 				</Button>
	// 				<Button className='flex-1'>Go to next lesson</Button>
	// 			</View>
	// 		</View>
	// 	)
	// }

	return (
		<TouchableWithoutFeedback onPress={toggleControls}>
			<View
				style={
					isFullScreen
						? {
								transform: [
									{
										rotate: '90deg',
									},
								],
						  }
						: {}
				}>
				<Video
					paused={!isPlaying}
					ref={ref}
					source={{
						uri,
						metadata,
					}}
					poster={poster}
					rate={playbackSpeed}
					onSeek={onSeek}
					onLoadStart={onVideoLoadStart}
					onBuffer={onBuffer}
					onLoad={onLoaded}
					repeat={repeat}
					onProgress={onProgress}
					onError={onError}
					resizeMode={isFullScreen ? 'contain' : 'cover'}
					muted={isMuted}
					showNotificationControls
					controls={false}
					audioOutput='speaker'
					preventsDisplaySleepDuringVideoPlayback
					progressUpdateInterval={250}
					onPlaybackRateChange={onPlaybackSpeedChange}
					bufferingStrategy={BufferingStrategyType.DEFAULT}
					renderLoader={() => (
						<View className='flex items-center justify-center w-full h-full'>
							<Spinner size='large' />
						</View>
					)}
					style={[
						{ width: '100%' },
						isFullScreen
							? {
									height: '100%',
									transform: [
										{
											rotate: '90deg',
										},
									],
							  }
							: { aspectRatio: 16 / 9 },
					]}
				/>
				{showControls && (
					<Animated.View
						entering={FadeIn}
						exiting={FadeOut}
						style={[
							{ width: '100%' },
							isFullScreen
								? {
										height: '100%',
										transform: [
											{
												rotate: '-90deg',
											},
										],
								  }
								: { aspectRatio: 16 / 9 },
						]}
						className='absolute bottom-0 left-0 justify-between right-0 pb-2 bg-black/50'>
						<View className='flex-row items-center justify-end p-4'>
							<View className='flex-row items-center justify-end'>
								{isFullScreen && (
									<Pressable
										accessibilityLabel='Exit fullscreen'
										hitSlop={5}
										onPress={() => setIsFullScreen?.(!isFullScreen)}
										className='size-8 items-center justify-center rounded-full active:bg-white/20 mr-2'>
										<IconImage
											source={require('@/assets/icons/video-x-close.svg')}
											className='size-[19]'
											tintColor='#fff'
										/>
									</Pressable>
								)}

								<Pressable
									accessibilityLabel='Toggle video settings'
									hitSlop={10}
									onPress={() => videoSettingsSheetRef.current?.present()}
									className='size-8 items-center justify-center rounded-full active:bg-white/20 mr-2'>
									<IconImage
										source={require('@/assets/icons/settings-line.svg')}
										className='size-[20]'
										tintColor='white'
									/>
								</Pressable>

								{/* {!isFullScreen && (
								)} */}
								{/* <Pressable
									onPress={togglePiPMode}
									accessibilityLabel='Toggle picture-in-picture mode'
									hitSlop={10}
									className='size-8 items-center justify-center rounded-full active:bg-white/20'>
									{isPiPModeActive ? (
										<IconImage
											source={require('@/assets/icons/quit-pip.svg')}
											className='size-[19]'
											tintColor='white'
										/>
									) : (
										<IconImage
											source={require('@/assets/icons/to-pip.svg')}
											className='size-[19]'
											tintColor='white'
										/>
									)}
								</Pressable> */}
							</View>
						</View>

						{!isLoading || !buffering ? (
							<Pressable
								onPress={togglePlayPause}
								accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
								hitSlop={12}
								className='size-16 items-center self-center justify-center rounded-full active:bg-white/20'>
								{isPlaying ? (
									<IconImage
										source={require('@/assets/icons/pause.svg')}
										className='size-12'
										tintColor='#fff'
									/>
								) : (
									<IconImage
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

						<View className={`w-[94%] mx-auto ${isFullScreen ? 'ios:pb-2' : ''}`}>
							<VideoSlider
								disabled={isLoading}
								duration={duration}
								currentTime={currentTime}
								bufferProgress={bufferProgress}
								onSeek={onVideoSeek}
								onTapEnd={hideControlsTimer}
								onDragEnd={hideControlsTimer}
								maxSeekPosition={
									maxAllowedTime ? (maxAllowedTime / 100) * duration : undefined
								}
								// width={landscape ? screenDimensions.width - 90 : undefined}
							/>

							<View className='flex-row items-center justify-between'>
								<View className='flex-row items-center gap-1'>
									<Text className='text-white text-sm'>
										{formatTime(currentTime)}
									</Text>
									<Text variant='bold' className='text-white text-sm'>
										/ {formatTime(duration)}
									</Text>
								</View>

								<View className='flex-row items-center gap-2'>
									<Pressable
										onPress={toggleMute}
										accessibilityLabel='Toggle mute'
										hitSlop={12}
										className='size-8 items-center justify-center rounded-full active:bg-white/20'>
										{isMuted ? (
											<IconImage
												source={require('@/assets/icons/volume-cross.svg')}
												className='size-[19]'
												tintColor='#fff'
											/>
										) : (
											<IconImage
												source={require('@/assets/icons/volume.svg')}
												className='size-[19]'
												tintColor='#fff'
											/>
										)}
									</Pressable>

									{/* {!isFullScreen && (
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
							)} */}

									<Pressable
										accessibilityLabel='Enter custom fullscreen'
										disabled={isLoading}
										hitSlop={12}
										onPress={() => setIsFullScreen?.(!isFullScreen)}
										className='size-8 items-center justify-center rounded-full active:bg-white/20'>
										{!isFullScreen ? (
											<IconImage
												source={require('@/assets/icons/fullscreen.svg')}
												className='size-[19]'
												tintColor='white'
											/>
										) : (
											<IconImage
												source={require('@/assets/icons/quit-fullscreen.svg')}
												className='size-[19]'
												tintColor='white'
											/>
										)}
									</Pressable>
								</View>
							</View>
						</View>
					</Animated.View>
				)}

				<VideoSettingsSheet
					ref={videoSettingsSheetRef}
					onPlaybackSpeedChange={onPlaybackSpeedChange}
					selectedPlaybackSpeed={playbackSpeed}
				/>
			</View>
		</TouchableWithoutFeedback>
	)
}
