import useSocket from '@/hooks/use-socket'
import { useUpdateModuleProgressMutation } from '@/services/queries/student'
import { captureError } from '@/utils/crash-reporting'
import * as React from 'react'
import type { VideoMetadata, VideoRef } from 'react-native-video'
import { VideoPlayer } from './video-player'

type CourseVideoPlayerProps = {
	source: string
	courseId: string
	moduleId: string
	moduleProgress?: number
	metadata?: VideoMetadata
	isFullScreen: boolean
	setIsFullScreen: React.Dispatch<React.SetStateAction<boolean>>
}

const ONE_MINUTE = 60 * 1000
const socket_url = process.env.EXPO_PUBLIC_SOCKET_IO_URL as string

export const CourseVideoPlayer = ({
	source,
	moduleProgress,
	courseId,
	moduleId,
	metadata,
	isFullScreen,
	setIsFullScreen,
}: CourseVideoPlayerProps) => {
	const videoRef = React.useRef<VideoRef>(null)
	const lastSentProgressRef = React.useRef(0)
	const intervalRef = React.useRef<ReturnType<typeof setInterval>>(null)
	const [isPlaying, setIsPlaying] = React.useState(false)
	const [{ progress, duration }, setVideoProgress] = React.useState({
		progress: 0,
		duration: 0,
	})

	const { connectionState, isConnected, connectionError, emit, on } = useSocket(socket_url, {
		enableLogging: __DEV__,
		onConnect: () => {
			console.log('Dashboard connected to real-time server')
		},
		onDisconnect: reason => {
			console.log('Dashboard disconnected:', reason)
		},
		onError: error => {
			captureError({
				error,
				type: 'HANDLED',
				name: 'Socket error - Update module video progress',
			})
		},
	})

	const onVideoPlayingChange = React.useCallback((isPlaying: boolean) => {
		setIsPlaying(isPlaying)
	}, [])

	const onVideoProgressChange = React.useCallback(
		({ progress, duration }: { progress: number; duration: number }) => {
			setVideoProgress({ progress, duration })
		},
		[]
	)

	const { mutate } = useUpdateModuleProgressMutation()

	// Store progress and duration in refs to access latest values in interval
	const progressRef = React.useRef(progress)
	const durationRef = React.useRef(duration)

	React.useEffect(() => {
		progressRef.current = progress
		durationRef.current = duration
	}, [progress, duration])

	// React.useEffect(() => {
	// 	if (!isConnected) return
	// 	const updateModuleProgress = on('update_module_progress', data => {
	// 		console.log('updateModuleProgress', data)
	// 	})

	// 	return () => {
	// 		updateModuleProgress?.()
	// 	}
	// }, [on, isConnected])

	React.useEffect(() => {
		if (!isPlaying || lastSentProgressRef.current >= 100) {
			return
		}

		intervalRef.current = setInterval(() => {
			const videoProgress = (progressRef.current / 1000 / (durationRef.current / 1000)) * 100

			if (
				Math.abs(Math.round(videoProgress) - lastSentProgressRef.current) >= 1 &&
				videoProgress <= 100 &&
				videoProgress > lastSentProgressRef.current
			) {
				const progressToSend = Math.min(Math.round(videoProgress), 100)
				mutate({
					course_id: courseId,
					payload: {
						current_progress: progressToSend,
						module_id: moduleId,
					},
				})
				lastSentProgressRef.current = progressToSend
			}
		}, ONE_MINUTE)

		return () => {
			if (intervalRef.current) {
				clearInterval(intervalRef.current)
			}
		}
	}, [isPlaying, courseId, moduleId, mutate])

	return (
		<VideoPlayer
			uri={source}
			ref={videoRef}
			onVideoPlayingChange={onVideoPlayingChange}
			onVideoProgressChange={onVideoProgressChange}
			maxAllowedTime={moduleProgress}
			metadata={metadata}
			isFullScreen={isFullScreen}
			setIsFullScreen={setIsFullScreen}
			// onFirstFrameRendered={onFirstFrameRender}
		/>
	)
}
