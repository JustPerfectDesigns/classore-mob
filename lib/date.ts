import {
	eachDayOfInterval,
	endOfMonth,
	endOfWeek,
	format,
	getDay,
	getDaysInMonth,
	startOfMonth,
	startOfWeek,
} from 'date-fns'

export const getWeekDays = (date: Date) => {
	const weekStartDate = startOfWeek(date)
	const weekEndDate = endOfWeek(date)

	const weekStartDay = format(weekStartDate, 'dd')
	const weekEndDay = format(weekEndDate, 'dd')
	const month = format(date, 'MMMM')
	const year = format(date, 'yyyy')

	const formattedWeek = `${month} ${weekStartDay} - ${weekEndDay}, ${year}`

	return formattedWeek
}

export const getMonthDays = (date: Date) => {
	const daysInMonth = getDaysInMonth(date)
	const currentMonth = format(date, 'MMMM')

	const year = format(date, 'yyy')

	return `${currentMonth} 1 - ${daysInMonth}, ${year}`
}

export const generateCalendarDays = (date: Date) => {
	// Get the first and last day of the current month
	const firstDayOfMonth = startOfMonth(date)
	const lastDayOfMonth = endOfMonth(date)

	// Generate all days in the current month
	const daysInMonth = eachDayOfInterval({
		start: firstDayOfMonth,
		end: lastDayOfMonth,
	})

	// Get the day of the week for the first day of the month (0 = Sunday, 6 = Saturday)
	const startDayIndex = getDay(firstDayOfMonth)

	// Add empty placeholders for days before the first day of the month
	const calendarDays = [...Array(startDayIndex).fill(null), ...daysInMonth]

	return calendarDays
}

	export const formatTime = (seconds: number): string => {
		const mins = Math.floor(seconds / 60)
		const secs = Math.floor(seconds % 60)
		return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
	}