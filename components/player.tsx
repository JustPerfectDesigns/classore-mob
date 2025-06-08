// import { View } from '@/ui/lean-view'
// import { Spinner } from '@/ui/spinner'
// import * as ScreenOrientation from 'expo-screen-orientation'
// import * as React from 'react'
// import Video, {
// 	BufferingStrategyType,
// 	type OnLoadData,
// 	type OnPlaybackStateChangedData,
// 	type OnSeekData,
// 	type VideoRef,
// } from 'react-native-video'

// type VideoPlayerProps = {
// 	uri: string
// 	ref?: React.RefObject<VideoRef | null>
// 	onVideoLoaded?: (duration: number) => void
// 	onVideoPlayingChange?: (isPlaying: boolean) => void
// 	videoIsPlaying?: boolean
// 	maxAllowedTime?: number
// 	setVideoDuration?: React.Dispatch<React.SetStateAction<number>>
// }

// export const VideoPlayer = ({
// 	uri,
// 	ref,
// 	onVideoLoaded,
// 	onVideoPlayingChange,
// 	maxAllowedTime,
// 	setVideoDuration,
// }: VideoPlayerProps) => {
// 	const [duration, setDuration] = React.useState(0)
// 	const [fullscreen, setFullscreen] = React.useState(false)

// 	// console.log('maxAllowedTime', maxAllowedTime)

// 	const onLoaded = React.useCallback(
// 		(e: OnLoadData) => {
// 			setDuration(e.duration)
// 			setVideoDuration?.(e.duration)
// 			onVideoLoaded?.(e.duration)
// 		},
// 		[onVideoLoaded, setVideoDuration]
// 	)

// 	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
// 	const onSeek = React.useCallback(
// 		(data: OnSeekData) => {
// 			if (!ref?.current || !maxAllowedTime) return

// 			const seekPercentage = (data.seekTime / duration) * 100
// 			const bufferPercentage = 5 // Allow 5% buffer

// 			if (seekPercentage > maxAllowedTime + bufferPercentage) {
// 				const allowedTime = (maxAllowedTime / 100) * duration
// 				ref.current.seek(allowedTime)
// 			}
// 		},
// 		[maxAllowedTime, duration]
// 	)

// 	const onFullscreenPlayerWillPresent = React.useCallback(async () => {
// 		await ScreenOrientation.unlockAsync()
// 	}, [])

// 	const onFullscreenPlayerWillDismiss = React.useCallback(async () => {
// 		await ScreenOrientation.lockAsync(
// 			ScreenOrientation.OrientationLock.PORTRAIT
// 		)
// 	}, [])

// 	const onFullscreenPlayerDidPresent = React.useCallback(() => {
// 		setFullscreen(true)
// 	}, [])

// 	const onFullscreenPlayerDidDismiss = React.useCallback(() => {
// 		setFullscreen(false)
// 	}, [])

// 	const onPlaybackStateChanged = React.useCallback(
// 		(e: OnPlaybackStateChangedData) => {
// 			onVideoPlayingChange?.(e.isPlaying)
// 		},
// 		[onVideoPlayingChange]
// 	)

// 	return (
// 		<Video
// 			source={{
// 				uri,
// 			}}
// 			muted={false}
// 			showNotificationControls={true}
// 			ref={ref}
// 			controls={true}
// 			onLoad={onLoaded}
// 			fullscreen={fullscreen}
// 			resizeMode={fullscreen ? 'contain' : 'cover'}
// 			onFullscreenPlayerWillPresent={onFullscreenPlayerWillPresent}
// 			onFullscreenPlayerWillDismiss={onFullscreenPlayerWillDismiss}
// 			onFullscreenPlayerDidPresent={onFullscreenPlayerDidPresent}
// 			onFullscreenPlayerDidDismiss={onFullscreenPlayerDidDismiss}
// 			onSeek={onSeek}
// 			progressUpdateInterval={250}
// 			preventsDisplaySleepDuringVideoPlayback={true}
// 			renderLoader={() => (
// 				<View className='flex items-center justify-center w-full h-full'>
// 					<Spinner size='large' />
// 				</View>
// 			)}
// 			ignoreSilentSwitch='ignore'
// 			onPlaybackStateChanged={onPlaybackStateChanged}
// 			bufferingStrategy={BufferingStrategyType.DEFAULT}
// 			className='aspect-video w-full'
// 			playInBackground={true}
// 			style={{ width: '100%', aspectRatio: 16 / 9 }}
// 		/>
// 	)
// }
