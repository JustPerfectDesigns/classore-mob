import { formatTime } from '@/lib/date'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { Dimensions, Pressable } from 'react-native'
import { Gesture, GestureDetector, State } from 'react-native-gesture-handler'
import Animated, {
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
	withTiming,
} from 'react-native-reanimated'
import { twMerge } from 'tailwind-merge'

const { width: screenWidth } = Dimensions.get('window')

interface VideoSliderProps {
	duration: number
	currentTime: number
	onSeek: (time: number) => void
	width?: number
	height?: number
	thumbSize?: number
	progressColor?: string
	bufferColor?: string
	trackColor?: string
	thumbColor?: string
	disabled?: boolean
	onDragEnd?: () => void
	onTapEnd?: () => void
	bufferProgress?: number
	maxSeekPosition?: number
	className?: string
}

export const VideoSlider = React.memo(
	({
		duration,
		currentTime,
		onSeek,
		width: propWidth,
		height = 3.5,
		thumbSize = 15,
		progressColor = 'white',
		bufferColor = 'rgb(255 255 255 / 0.5)',
		trackColor = 'rgba(255, 255, 255, 0.3)',
		thumbColor = '#FFFFFF',
		disabled = false,
		onDragEnd,
		onTapEnd,
		bufferProgress,
		maxSeekPosition,
		className,
	}: VideoSliderProps) => {
		// Use screen width if no width prop is provided
		const [dimensions, setDimensions] = React.useState(Dimensions.get('window'))
		const width = propWidth || dimensions.width - 40

		// Update dimensions on screen rotation
		React.useEffect(() => {
			const subscription = Dimensions.addEventListener('change', ({ window }) => {
				setDimensions(window)
			})

			return () => subscription?.remove()
		}, [])

		// Shared values for smooth animations
		const isDragging = useSharedValue(false)
		const dragValue = useSharedValue(0)
		const thumbScale = useSharedValue(1)
		const thumbPosition = useSharedValue(0)
		const progressWidth = useSharedValue(0)
		const startPosition = useSharedValue(0)

		// // Calculate progress based on current time
		// const progress = duration > 0 ? Math.min(currentTime / duration, 1) : 0

		// Update thumb position when currentTime changes or when not dragging
		React.useEffect(() => {
			if (!isDragging.value) {
				const newProgress = duration > 0 ? Math.min(currentTime / duration, 1) : 0
				const newPosition = newProgress * width
				progressWidth.value = withSpring(newPosition, { damping: 20 })
				thumbPosition.value = withSpring(newPosition, { damping: 20 })
			}
		}, [currentTime, duration, isDragging, progressWidth, thumbPosition, width])

		const seekToTime = (time: number) => {
			const clampedTime =
				maxSeekPosition !== undefined ? Math.min(time, maxSeekPosition) : time
			onSeek(Math.max(0, Math.min(duration, clampedTime)))
		}

		const updateDisplayTime = (time: number) => {
			const displayTime =
				maxSeekPosition !== undefined ? Math.min(time, maxSeekPosition) : time
			setDisplayTime(displayTime)
		}

		const setDraggingState = (dragging: boolean) => {
			setIsCurrentlyDragging(dragging)
		}

		// Pan gesture for smooth dragging
		const panGesture = Gesture.Pan()
			.enabled(!disabled)
			.onStart(() => {
				if (onDragEnd) runOnJS(onDragEnd)()

				isDragging.value = true
				runOnJS(setDraggingState)(true)
				startPosition.value = thumbPosition.value

				// Scale up thumb with spring animation
				thumbScale.value = withSpring(1.3, {
					damping: 15,
					stiffness: 150,
				})
			})
			.onUpdate(event => {
				const newPosition = Math.max(
					0,
					Math.min(width - thumbSize, startPosition.value + event.translationX)
				)

				// Calculate max position based on maxSeekPosition
				const maxPosition =
					maxSeekPosition !== undefined
						? (maxSeekPosition / duration) * (width - thumbSize)
						: width - thumbSize

				// Clamp position to maxPosition
				const clampedPosition = Math.min(newPosition, maxPosition)

				thumbPosition.value = clampedPosition
				progressWidth.value = (clampedPosition / (width - thumbSize)) * width

				const newProgress = clampedPosition / (width - thumbSize)
				const newTime = newProgress * duration
				dragValue.value = newTime

				// Update display time during drag
				runOnJS(updateDisplayTime)(newTime)
			})
			.onEnd(() => {
				if (onDragEnd) runOnJS(onDragEnd)()
				const newProgress = thumbPosition.value / (width - thumbSize)
				const newTime = Math.max(0, Math.min(duration, newProgress * duration))

				// Seek to new time
				runOnJS(seekToTime)(newTime)

				isDragging.value = false
				runOnJS(setDraggingState)(false)
				dragValue.value = 0

				// Scale down thumb
				thumbScale.value = withSpring(1, {
					damping: 15,
					stiffness: 150,
				})
			})

		// Tap gesture for seeking
		const tapGesture = Gesture.Tap()
			.enabled(!disabled)
			.onBegin(() => {
				// Stop event propagation
				return true // This marks the gesture as handled
			})
			.onEnd(event => {
				if (event.state !== State.ACTIVE) return
				if (onTapEnd) runOnJS(onTapEnd)()

				// Calculate max progress based on maxSeekPosition
				const maxProgress = maxSeekPosition !== undefined ? maxSeekPosition / duration : 1

				const newProgress = Math.max(0, Math.min(maxProgress, event.x / width))
				const newTime = newProgress * duration

				// Animate to new position
				thumbPosition.value = withSpring(newProgress * (width - thumbSize), {
					damping: 15,
					stiffness: 150,
				})
				progressWidth.value = withSpring(newProgress * width, {
					damping: 15,
					stiffness: 150,
				})

				runOnJS(seekToTime)(newTime)
			})

		// Combine gestures - pan has priority over tap
		const composedGesture = Gesture.Race(panGesture, tapGesture)

		// Animated styles
		const thumbAnimatedStyle = useAnimatedStyle(() => {
			return {
				transform: [{ translateX: thumbPosition.value }, { scale: thumbScale.value }],
			}
		})

		const progressAnimatedStyle = useAnimatedStyle(() => {
			return {
				width: Math.max(0, progressWidth.value),
			}
		})

		const bufferAnimatedStyle = useAnimatedStyle(() => {
			return {
				width: Math.min(bufferProgress ?? 0, progressWidth.value),
			}
		})

		const tooltipAnimatedStyle = useAnimatedStyle(() => {
			const opacity = isDragging.value ? 1 : 0
			const translateY = isDragging.value ? 0 : -10

			return {
				opacity: withTiming(opacity, { duration: 200 }),
				transform: [
					{ translateY: withTiming(translateY, { duration: 200 }) },
					{ translateX: thumbPosition.value - 20 }, // Center tooltip on thumb
				],
			}
		})

		// Use regular state for display time to avoid reading shared values during render
		const [displayTime, setDisplayTime] = React.useState(currentTime)
		const [isCurrentlyDragging, setIsCurrentlyDragging] = React.useState(false)

		// Update display time when not dragging
		React.useEffect(() => {
			if (!isCurrentlyDragging) {
				setDisplayTime(currentTime)
			}
		}, [currentTime, isCurrentlyDragging])

		return (
			<View>
				{/* Slider Container */}
				<GestureDetector gesture={composedGesture}>
					<Animated.View
						className={twMerge('relative justify-center', className)}
						style={{ width, height: Math.max(thumbSize, 30) }}>
						{/* Track Background */}
						<Pressable
							hitSlop={16}
							// onPress={() => console.log('pressed')}
							className='absolute rounded-full'
							style={{
								width,
								height,
								backgroundColor: trackColor,
								top: (Math.max(thumbSize, 44) - height) / 2,
							}}
						/>

						{/* Buffer Indicator */}
						<Animated.View
							className='absolute rounded-full opacity-40'
							style={[
								{
									height,
									backgroundColor: bufferColor,
									top: (Math.max(thumbSize, 44) - height) / 2,
								},
								bufferAnimatedStyle,
							]}
						/>

						{/* Progress Fill */}
						<Animated.View
							className='absolute rounded-full'
							style={[
								{
									height,
									backgroundColor: progressColor,
									top: (Math.max(thumbSize, 44) - height) / 2,
								},
								progressAnimatedStyle,
							]}
						/>

						{/* Draggable Thumb */}
						<Animated.View
							className='absolute rounded-full'
							style={[
								{
									width: thumbSize,
									height: thumbSize,
									backgroundColor: thumbColor,
									borderWidth: 2,
									borderColor: progressColor,
									top: (Math.max(thumbSize, 44) - thumbSize) / 2,
									shadowColor: '#000',
									shadowOffset: { width: 0, height: 2 },
									shadowOpacity: 0.25,
									shadowRadius: 3.84,
									elevation: 5,
								},
								thumbAnimatedStyle,
							]}
						/>

						{/* Tooltip during drag */}
						<Animated.View
							className='absolute -top-5 left-2 bg-primary-300 px-2 py-1 rounded-lg'
							style={tooltipAnimatedStyle}
							pointerEvents='none'>
							<Text className='text-white text-xs font-geist-medium'>
								{formatTime(displayTime)}
							</Text>
						</Animated.View>
					</Animated.View>
				</GestureDetector>
			</View>
		)
	}
)
