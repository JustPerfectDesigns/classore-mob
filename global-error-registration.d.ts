import type { HTTPError } from 'ky'

interface ApiError extends HTTPError {
	status: string
	error: string
	success: boolean
	message: string
	errorCode: string
}

declare module '@tanstack/react-query' {
	interface Register {
		defaultError: ApiError
	}
}