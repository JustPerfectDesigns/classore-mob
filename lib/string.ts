import { format } from 'date-fns'

export const capitalize = (value: string) => {
	if (!value) return ''
	return value.charAt(0).toUpperCase() + value.slice(1)
}

export const capitalizeEachWord = (value: string | undefined) => {
	if (!value) return 'Anonymous'

	return value
		.split(' ')
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ')
}

export const formatEmail = (email: string | undefined) => {
	if (!email) {
		throw new Error('Email address is required')
	}

	const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
	if (!emailRegex.test(email?.trim())) {
		throw new Error('Invalid email format')
	}

	const [local, domain] = email.split('@')
	// Mask the local part except for the first two characters and last two characters
	const maskedLocal =
		local.length > 4 ? `${local.slice(0, 2)}******${local.slice(-2)}` : local

	return `${maskedLocal}@${domain}`
}

export const getInitials = (value: string) =>
	value
		.split(' ')
		.map(word => word.substring(0, 1))
		.join('')

/**
 * Generates an array of the years starting from 1990 and ending in the current year. return an array with this structure [{label: "", value: ""}]
 */
export const generateYears = () => {
	const currentYear = new Date().getFullYear()
	const startYear = 1990
	const years = []

	for (let year = currentYear; year >= startYear; year--) {
		years.push({
			label: year.toString(),
			value: year.toString(),
		})
	}

	return years
}

/**
 * Generates an array of the months starting from January and ending in December. return an array with this structure [{label: "", value: ""}]
 */
export const generateMonths = () => {
	const months = []
	for (let month = 0; month < 12; month++) {
		const date = new Date(2023, month, 1)
		const monthName = format(date, 'MMMM')
		const value = date.getMonth().toString()

		months.push({
			label: monthName,
			value,
		})
	}

	return months
}

export const convertSecondsToMinSec = (totalSeconds: number) => {
	if (Number.isNaN(totalSeconds) || totalSeconds <= 0) {
		return '--:--'
	}

	const minutes = Math.floor(totalSeconds / 60)
	const seconds = Math.floor(totalSeconds % 60)

	const formattedSeconds = seconds.toString().padStart(2, '0')
	const formattedMinutes = minutes.toString().padStart(2, '0')
	return `${formattedMinutes}:${formattedSeconds}`
}

export const numberToLetter = (num: number) => {
	if (Number.isNaN(num)) return ''
	return String.fromCharCode(96 + num) // 97 is 'a' in ASCII
}

interface GradientStop {
	color: string
	position?: number
}

export interface ExpoGradientProps {
	colors: string[]
	locations?: number[]
	start: { x: number; y: number }
	end: { x: number; y: number }
}

export const cssToExpoGradient = (
	cssGradients: string[]
): ExpoGradientProps[] => {
	return cssGradients.map(cssGradient => {
		// Extract angle and color stops
		const angleMatch = cssGradient.match(/(\d+)deg/)
		const stopsMatch = cssGradient.matchAll(
			/(rgba?\([^)]+\)|#\w+)\s*(\d*(?:\.\d+)?%?)/g
		)

		const angle = angleMatch ? Number.parseInt(angleMatch[1], 10) : 180 // Default to 180deg if no angle
		const stops: GradientStop[] = []

		for (const match of stopsMatch) {
			stops.push({
				color: match[1],
				position: match[2] ? Number.parseFloat(match[2]) / 100 : undefined,
			})
		}

		// Convert angle to Expo's start/end points
		const radians = (angle * Math.PI) / 180
		const start = {
			x: Math.round(((Math.sin(radians) + 1) / 2) * 100) / 100,
			y: Math.round(((Math.cos(radians) + 1) / 2) * 100) / 100,
		}
		const end = {
			x: Math.round(((Math.sin(radians + Math.PI) + 1) / 2) * 100) / 100,
			y: Math.round(((Math.cos(radians + Math.PI) + 1) / 2) * 100) / 100,
		}

		// Prepare Expo props
		return {
			colors: stops.map(stop => stop.color),
			locations: stops.some(stop => stop.position !== undefined)
				? stops.map(stop => stop.position ?? 1)
				: undefined,
			start,
			end,
		}
	})
}
