// import { useUpdateModuleProgressMutation } from '@/services/queries/student'
// import { getVideoInfoAsync } from 'expo-video-metadata'
// import * as React from 'react'
// import type { VideoRef } from 'react-native-video'
// import { VideoPlayer } from './player'

// type CourseVideoPlayerProps = {
// 	source: string
// 	courseId: string
// 	moduleId: string
// 	moduleProgress?: number
// 	isModalOpen: boolean
// }
// export const CourseVideoPlayer = ({
// 	source,
// 	moduleProgress,
// 	isModalOpen,
// 	courseId,
// 	moduleId,
// }: CourseVideoPlayerProps) => {
// 	const videoRef = React.useRef<VideoRef>(null)
// 	const lastSentProgressRef = React.useRef(0)
// 	const [isPlaying, setIsPlaying] = React.useState(false)

// 	const [videoDuration, setVideoDuration] = React.useState(0)

// 	const onLoaded = React.useCallback(
// 		(duration: number) => {
// 			if (moduleProgress && moduleProgress !== 100 && duration) {
// 				const currentProgress = ((moduleProgress ?? 0) / 100) * duration
// 				videoRef.current?.seek(currentProgress)
// 			}
// 		},
// 		[moduleProgress]
// 	)

// 	// const onFirstFrameRender = React.useCallback(() => {
// 	// 	const currentProgress =
// 	// 		moduleProgress && moduleProgress !== 100
// 	// 			? ((moduleProgress ?? 0) / 100) * (videoDuration ?? 0)
// 	// 			: 0
// 	// 	videoRef.current?.seek(currentProgress)
// 	// }, [moduleProgress, videoDuration])

// 	const onVideoPlayingChange = React.useCallback((isPlaying: boolean) => {
// 		setIsPlaying(isPlaying)
// 	}, [])

// 	const { mutate } = useUpdateModuleProgressMutation()
// 	React.useEffect(() => {
// 		if (!isPlaying) return

// 		const updateProgress = async () => {
// 			const currentTime = await videoRef.current?.getCurrentPosition()
// 			if (!currentTime) return
// 			const videoProgress = (currentTime / videoDuration) * 100
// 			if (
// 				(Math.abs(Math.round(videoProgress) - lastSentProgressRef.current) >=
// 					1 &&
// 					videoProgress <= 100 &&
// 					videoProgress > lastSentProgressRef.current) ||
// 				(videoProgress === 100 && lastSentProgressRef.current !== 100)
// 			) {
// 				const progressToSend = Math.min(Math.round(videoProgress), 100)
// 				mutate({
// 					course_id: courseId,
// 					payload: {
// 						current_progress: progressToSend,
// 						module_id: moduleId,
// 					},
// 				})
// 				lastSentProgressRef.current = progressToSend
// 			}
// 		}
// 		updateProgress()
// 		const intervalId =
// 			lastSentProgressRef.current < 100
// 				? setInterval(updateProgress, 10000)
// 				: null
// 		return () => {
// 			if (intervalId) clearInterval(intervalId)
// 		}
// 	}, [courseId, moduleId, mutate, isPlaying, videoDuration])

// 	React.useEffect(() => {
// 		if (isPlaying && isModalOpen) {
// 			videoRef.current?.pause()
// 		}
// 	}, [isPlaying, isModalOpen])

// 	React.useEffect(() => {
// 		const getVideoMetadata = async () => {
// 			const result = await getVideoInfoAsync(source)
// 			setVideoDuration(result.duration)
// 		}
// 		getVideoMetadata()
// 	}, [source])

// 	return (
// 		<VideoPlayer
// 			uri={source}
// 			ref={videoRef}
// 			onVideoLoaded={onLoaded}
// 			onVideoPlayingChange={onVideoPlayingChange}
// 			maxAllowedTime={moduleProgress}
// 			setVideoDuration={setVideoDuration}
// 			// onFirstFrameRendered={onFirstFrameRender}
// 		/>
// 	)
// }
