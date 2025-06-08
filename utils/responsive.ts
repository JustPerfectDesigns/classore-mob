import { Dimensions, PixelRatio, Platform } from 'react-native'

const pixelRatio = PixelRatio.get()

const percentageCalculation = (max: number, val: number) => max * (val / 100)

export const responsiveFontScale = (size: number): number => {
	if (Platform.OS === 'android' || Platform.OS === 'ios') {
		return Number(((size * responsiveWidth(3.3)) / 14).toFixed(2))
	}
	if (pixelRatio === 2) {
		return size * 1.25
	}
	if (pixelRatio === 3) {
		return size * 1.4
	}
	return size
}

export const getWindowWidth = () => {
	const { width } = Dimensions.get('window')
	return width
}

export const getWindowHeight = () => {
	const { height } = Dimensions.get('window')
	return height
}

export const responsiveSize = (size: number): number => {
	const multiplier = 2.2
	return ((getWindowHeight() / getWindowWidth()) * size) / multiplier
}

export const responsiveHeight = (h: number) => {
	return percentageCalculation(getWindowHeight(), h)
}

export const responsiveWidth = (w: number) => {
	return percentageCalculation(getWindowWidth(), w)
}
