import { IS_IOS } from '@/constants/platform'
import { cssInterop } from 'nativewind'
import { default as PinarCarousel, type Props } from 'pinar'
import * as React from 'react'
import { AccessibilityInfo, type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

type CarouselRef = React.ElementRef<typeof PinarCarousel>
type CarouselProps = Partial<Props> & {
	className?: string
	dotClassName?: string
	activeDotClassName?: string
	dotsContainerStyle?: string
	dotContainerStyles?: StyleProp<ViewStyle>
}

const DOTS_WIDTH = 17
const DOTS_HEIGHT = 4

const Carousel = React.forwardRef<CarouselRef, CarouselProps>((props, ref) => {
	const { onIndexChanged, showsControls, ...rest } = props

	const handleIndexChanged = ({ index, total }: { index: number; total: number }) => {
		if (IS_IOS) {
			const page = index + 1
			AccessibilityInfo.announceForAccessibility(`Changed to page ${page}/${total}`)
		}
	}

	return (
		// @ts-expect-error
		<PinarCarousel
			{...rest}
			onIndexChanged={handleIndexChanged}
			showsControls={false}
			ref={ref}
			dotsContainerStyle={[styles.dots, props.dotContainerStyles]}
			dotStyle={styles.dot}
			activeDotStyle={styles.activeDot}
		/>
	)
})

cssInterop(Carousel, {
	className: {
		target: 'style',
	},
	dotClassName: {
		target: 'dotStyle',
	},
	activeDotClassName: {
		target: 'activeDotStyle',
	},
	dotsContainerStyle: {
		target: 'dotsContainerStyle',
	},
})

const styles = StyleSheet.create({
	container: {
		// flex: 1,
	},
	dot: {
		height: DOTS_HEIGHT,
		width: DOTS_WIDTH,
		backgroundColor: '#D2C4EC',
		borderRadius: 50,
	},
	activeDot: {
		backgroundColor: '#6F42C1',
		height: DOTS_HEIGHT,
		width: DOTS_WIDTH,
		borderRadius: 50,
	},
	dots: {
		flexDirection: 'row',
		gap: 4,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: 'transparent',
	},
})

export { Carousel, type CarouselProps, type CarouselRef }
