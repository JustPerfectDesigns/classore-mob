import { format as formatTime } from 'date-fns/format'
import * as React from 'react'

const calculateInitialTime = ({ minutes, seconds }: Time): number => {
	const initialMinutes = minutes * 60 * 1000
	const initialSeconds = seconds * 1000
	const initialTime = initialMinutes + initialSeconds

	return initialTime
}

const calculateRemainingMinutes = (remainingTime: number): number =>
	Math.floor(remainingTime / (60 * 1000))

const calculateRemainingSeconds = (remainingTime: number): number =>
	Math.floor((remainingTime / 1000) % 60)

type useCountdownParams = {
	minutes?: number
	seconds?: number
	autoStart?: boolean
	onCompleted?: VoidFunction
}

type Time = {
	minutes: number
	seconds: number
}

export const useCountdown = ({
	minutes = 0,
	seconds = 0,
	autoStart = false,
	onCompleted,
}: useCountdownParams = {}) => {
	const id = React.useRef<NodeJS.Timeout | number>(0)

	// time
	const [remainingTime, setRemainingTime] = React.useState(
		calculateInitialTime({ minutes, seconds })
	)

	// status
	const [isActive, setIsActive] = React.useState(false)

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (autoStart) {
			id.current = setInterval(calculateRemainingTime, 1000)

			setIsActive(true)
		}

		return () => clearInterval(id.current)
	}, [])

	const calculateRemainingTime = () => {
		setRemainingTime(time => {
			if (time - 1000 <= 0) {
				clearInterval(id.current)
				onCompleted?.()

				setIsActive(false)

				return 0
			}

			return time - 1000
		})
	}

	const start = () => {
		id.current = setInterval(calculateRemainingTime, 1000)

		setIsActive(true)
	}

	const reset = (time: Time = { minutes, seconds }) => {
		clearInterval(id.current)

		if (autoStart) {
			id.current = setInterval(calculateRemainingTime, 1000)

			setIsActive(true)
		} else {
			setIsActive(false)
		}

		setRemainingTime(calculateInitialTime(time))
	}

	return {
		minutes: calculateRemainingMinutes(remainingTime),
		seconds: calculateRemainingSeconds(remainingTime),
		formatted: formatTime(remainingTime, 'mm:ss'),
		isActive,
		start,
		reset,
	}
}