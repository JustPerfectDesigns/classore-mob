import { IS_ANDROID } from '@/constants/platform'
import { formatTime } from '@/lib/date'
import * as ScreenOrientation from 'expo-screen-orientation'
import {
	type PlayerError,
	type VideoSource,
	VideoView,
	isPictureInPictureSupported,
	useVideoPlayer,
} from 'expo-video'
import React from 'react'
import { BackHandler, Pressable, StatusBar, TouchableWithoutFeedback } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import type { VideoMetadata } from 'react-native-video'
import { IconImage } from './image'
import { View } from './lean-view'
import { Spinner } from './spinner'
import { Text } from './typography'
import { VideoSlider } from './video-slider'

type VideoProps = {
	source: string
	isFullScreen?: boolean
	setIsFullScreen?: React.Dispatch<React.SetStateAction<boolean>>
	ref: React.RefObject<VideoView | null>
	maxAllowedTime?: number
	metadata?: VideoMetadata
	onVideoPlayingChange?: (isPlaying: boolean) => void
	onVideoProgressChange?: (progress: { progress: number; duration: number }) => void
}

export const Video = ({
	source,
	isFullScreen,
	setIsFullScreen,
	ref,
	maxAllowedTime,
	metadata,
	onVideoPlayingChange,
	onVideoProgressChange,
}: VideoProps) => {
	const videoMetadata: VideoSource = React.useMemo(() => {
		return {
			metadata,
			uri: source,
			contentType: 'auto',
		}
	}, [metadata, source])

	const player = useVideoPlayer(videoMetadata, player => {
		player.pause()
		player.timeUpdateEventInterval = 1
		player.showNowPlayingNotification
	})

	const [currentTime, setCurrentTime] = React.useState(0)
	const [showControls, setShowControls] = React.useState(true)
	const [isPlaying, setIsPlaying] = React.useState(false)
	const [isMuted, setIsMuted] = React.useState(false)
	const [isPipMode, setIsPipMode] = React.useState(false)
	const [playerError, setPlayerError] = React.useState<PlayerError | undefined>(undefined)
	const [bufferPosition, setBufferPosition] = React.useState(0)
	const [{ status, oldStatus }, setPlayerStatus] = React.useState({
		status: player.status,
		oldStatus: null as string | null,
	})

	const controlsTimeoutRef = React.useRef<NodeJS.Timeout | number | null>(null)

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

	const toggleControls = React.useCallback(() => {
		setShowControls(!showControls)
	}, [showControls])

	const toggleMute = React.useCallback(() => {
		player.muted = !player.muted
		hideControlsTimer()
	}, [player, hideControlsTimer])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const togglePiPMode = React.useCallback(async () => {
		try {
			if (isPipMode) {
				await ref.current?.stopPictureInPicture()
			} else {
				await ref.current?.startPictureInPicture()
			}
		} catch (error) {
			console.log(error)
		}
		hideControlsTimer()
	}, [isPipMode, hideControlsTimer])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const togglePlayPause = React.useCallback(() => {
		if (isPlaying) {
			player.pause()
		} else {
			player.play()
		}

		hideControlsTimer()
	}, [player, hideControlsTimer])

	/**
	 * Adjusts the player's current time based on the module's progress.
	 * If the module's progress is not 100%, it calculates the current time
	 * as a percentage of the player's total duration and seeks to that time.
	 * Otherwise, it defaults to the start of the video. Updates the current
	 * time state with the calculated progress.
	 */
	const onFirstFrameRender = React.useCallback(() => {
		if (!maxAllowedTime) return
		const currentProgress =
			maxAllowedTime !== 100 ? ((maxAllowedTime ?? 0) / 100) * (player.duration ?? 0) : 0
		player.currentTime = currentProgress
		setCurrentTime(currentProgress)
	}, [maxAllowedTime, player])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const onVideoSeek = React.useCallback(
		(position: number) => {
			if (!ref?.current) return
			const maxPosition = maxAllowedTime
				? (maxAllowedTime / 100) * player.duration
				: player.duration
			const clampedTime = Math.min(position, maxPosition)
			player.seekBy(clampedTime)
			setCurrentTime(clampedTime)
			hideControlsTimer()
		},
		[hideControlsTimer, maxAllowedTime, player]
	)

	// event listeners
	React.useEffect(() => {
		const statusListener = player.addListener('statusChange', status => {
			setPlayerStatus(prev => ({
				status: status.status,
				oldStatus: prev.status,
			}))
		})

		const mutedListener = player.addListener('mutedChange', muted => {
			setIsMuted(muted.muted)
		})

		return () => {
			statusListener.remove()
			mutedListener.remove()
		}
	}, [player])

	React.useEffect(() => {
		const playListener = player.addListener('playingChange', playing => {
			setIsPlaying(playing.isPlaying)
			onVideoPlayingChange?.(playing.isPlaying)
		})

		return () => {
			playListener.remove()
		}
	}, [player, onVideoPlayingChange])

	React.useEffect(() => {
		const timeUpdateListener = player.addListener('timeUpdate', data => {
			// progress.value = data.currentTime
			setCurrentTime(data.currentTime)
			setBufferPosition(data.bufferedPosition)
			onVideoProgressChange?.({
				progress: data.currentTime,
				duration: player.duration,
			})
		})

		return () => {
			timeUpdateListener.remove()
		}
	}, [player, onVideoProgressChange])

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (isPlaying) {
			hideControlsTimer()
		} else {
			setShowControls(true)
			if (controlsTimeoutRef.current) {
				clearTimeout(controlsTimeoutRef.current)
			}
		}
	}, [isPlaying])

	React.useEffect(() => {
		if (isFullScreen) {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
			if (IS_ANDROID) {
				StatusBar.setHidden(true, 'fade')
			}
		} else {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT)
			if (IS_ANDROID) {
				StatusBar.setHidden(false, 'fade')
			}
		}

		return () => {
			ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT)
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

	if (status === 'loading' && oldStatus !== 'readyToPlay') {
		return (
			<View className='w-full aspect-video items-center justify-center gap-4 bg-sub'>
				<Spinner color='white' size='large' />
				<Text className='ext-xs uppercase tracking-widest text-white'>
					Loading video...
				</Text>
			</View>
		)
	}

	if (playerError) {
		return (
			<View className='w-full aspect-video items-center justify-center gap-4 bg-surface'>
				<IconImage
					source={require('@/assets/icons/x-close.svg')}
					className='size-8'
					tintColor='#fff'
				/>
				<Text className='ext-xs text-white'>Error playing video. Please try again</Text>
			</View>
		)
	}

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
				<VideoView
					player={player}
					ref={ref}
					allowsFullscreen
					allowsPictureInPicture
					contentFit={isFullScreen ? 'cover' : 'contain'}
					nativeControls={false}
					onFirstFrameRender={onFirstFrameRender}
					onPictureInPictureStart={() => setIsPipMode(true)}
					onPictureInPictureStop={() => setIsPipMode(false)}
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

				{showControls ? (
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
							{isFullScreen && (
								<Pressable
									accessibilityLabel='Exit fullscreen'
									hitSlop={5}
									onPress={() => setIsFullScreen?.(!isFullScreen)}
									className='size-8 items-center justify-center rounded-full active:bg-white/20 mr-2'>
									<IconImage
										source={require('@/assets/icons/x-close.svg')}
										className='size-6'
										tintColor='white'
									/>
								</Pressable>
							)}

							{!isFullScreen && isPictureInPictureSupported() && (
								<Pressable
									onPress={togglePiPMode}
									accessibilityLabel='Toggle picture-in-picture mode'
									hitSlop={10}
									className='size-8 items-center justify-center rounded-full active:bg-white/20'>
									{isPipMode ? (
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
								</Pressable>
							)}
						</View>

						{player.status !== 'loading' ? (
							<Pressable
								onPress={togglePlayPause}
								accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
								hitSlop={10}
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

						<View className='w-[94%] mx-auto'>
							<VideoSlider
								disabled={player.status === 'loading'}
								duration={player.duration}
								currentTime={currentTime}
								bufferProgress={bufferPosition}
								onSeek={onVideoSeek}
								onTapEnd={hideControlsTimer}
								onDragEnd={hideControlsTimer}
								maxSeekPosition={
									maxAllowedTime
										? (maxAllowedTime / 100) * player.duration
										: undefined
								}
								// width={landscape ? screenDimensions.width - 90 : undefined}
							/>

							<View className='flex-row items-center justify-between'>
								<View className='flex-row items-center gap-1'>
									<Text className='text-white text-sm'>
										{formatTime(currentTime)}
									</Text>
									<Text variant='bold' className='text-white text-sm'>
										/ {formatTime(player.duration)}
									</Text>
								</View>

								<View className='flex-row items-center gap-2'>
									<Pressable
										onPress={toggleMute}
										accessibilityLabel='Toggle mute'
										hitSlop={10}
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

									<Pressable
										accessibilityLabel='Enter custom fullscreen'
										disabled={player.status === 'loading'}
										hitSlop={10}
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
				) : null}
			</View>
		</TouchableWithoutFeedback>
	)
}
