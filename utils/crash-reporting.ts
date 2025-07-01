import { IS_PRODUCTION } from '@/constants/config'
import type { StoredUser } from '@/services/types'
import * as Sentry from '@sentry/react-native'
import { storage } from './storage'

/**
 *  This is where you put your crash reporting service initialization code to call in `./app/app.tsx`
 */
export const initCrashReporting = () => {
	Sentry.init({
		dsn: 'https://d9ef533ca053307e20be7edbd6e38f95@o4508138038165504.ingest.us.sentry.io/4508145709350912',
		debug: false,
		// Adds more context data to events (IP address, cookies, user, etc.)
		// For more information, visit: https://docs.sentry.io/platforms/react-native/data-management/data-collected/
		sendDefaultPii: true,
		// Set tracesSampleRate to 1.0 to capture 100% of transactions for tracing.
		// We recommend adjusting this value in production.
		// Learn more at
		// https://docs.sentry.io/platforms/react-native/configuration/options/#traces-sample-rate
		tracesSampleRate: 1.0,
		// profilesSampleRate is relative to tracesSampleRate.
		// Here, we'll capture profiles for 100% of transactions.
		profilesSampleRate: 1.0,
		replaysSessionSampleRate: 0.1,
		replaysOnErrorSampleRate: 1.0,
		integrations: [
			Sentry.mobileReplayIntegration({
				maskAllImages: true,
				maskAllText: false,
				maskAllVectors: true,
			}),
		],
	})
}

/**
 * Manually report a handled error.
 */
type captureErrorProps = {
	error: unknown
	type?: 'FATAL' | 'HANDLED'
	name?: string
}
export const captureError = ({ error, type = 'FATAL', name }: captureErrorProps) => {
	const user = storage.get<StoredUser | null>({ key: 'user' })

	if (IS_PRODUCTION) {
		// In production, utilize crash reporting service of choice below:
		Sentry.captureException(error, {
			...(user && {
				user,
			}),
			tags: {
				type,
				name,
			},
		})
		return
	}

	// Log to console and Reactotron in development
	const message = (error as Error).message || 'Unknown'
	console.error(name, error)
	console.log(message, type)
}
