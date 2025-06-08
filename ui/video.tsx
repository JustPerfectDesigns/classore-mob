import { VideoView, type VideoViewProps } from 'expo-video'
import { cssInterop } from 'nativewind'
import * as React from 'react'

type VideoRef = VideoView

interface VideoProps extends VideoViewProps {}

const Video = React.forwardRef<VideoRef, VideoProps>((props, ref) => {
	return (
		<VideoView
			ref={ref}
			{...props}
			contentFit={props.contentFit || 'cover'}
			allowsFullscreen
			allowsPictureInPicture
			startsPictureInPictureAutomatically
		/>
	)
})

cssInterop(Video, {
	className: {
		target: 'style',
	},
})

export { Video, type VideoRef }
