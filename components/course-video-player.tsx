import { useUpdateModuleProgressMutation } from '@/services/queries/student'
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

	React.useEffect(() => {
		if (!isPlaying || lastSentProgressRef.current >= 100) {
			return
		}

		console.log({
			courseId,
			moduleId,
			isPlaying,
		})

		intervalRef.current = setInterval(() => {
			const videoProgress = (progressRef.current / durationRef.current) * 100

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
