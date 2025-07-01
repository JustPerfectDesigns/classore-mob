import { ErrorFallback } from '@/components/error-fallback'
import { NetworkBanner } from '@/components/network-banner'
import { UpdateBanner } from '@/components/update-banner'
import { IS_NATIVE } from '@/constants/platform'
import { useGlobalStore } from '@/store/global'
import { captureError } from '@/utils/crash-reporting'
import { storage } from '@/utils/storage'
import NetInfo from '@react-native-community/netinfo'
import {
	QueryClient,
	QueryClientProvider,
	QueryErrorResetBoundary,
	focusManager,
	onlineManager,
} from '@tanstack/react-query'
import { TimeoutError } from 'ky'
import * as React from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import ErrorBoundary from 'react-native-error-boundary'
import { toast } from 'sonner-native'

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			refetchOnMount: false,
			refetchOnReconnect: true,
			staleTime: 30 * (60 * 1000), // 30 mins
			gcTime: 35 * (60 * 1000), // 35 mins
			retry: (failureCount, error) => {
				if (error?.response?.status === 400 || error?.response?.status === 401) {
					return false
				}

				return failureCount <= 1
			},
		},
		mutations: {
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			onSuccess: (data: any) => {
				queryClient.invalidateQueries()
				toast.success(data?.message)
			},
			onError: error => {
				toast.error(error.message || 'Something went wrong')

				if (error instanceof TimeoutError) {
					toast.error('Connection timeout, please try again!')
					captureError({
						error,
						type: 'FATAL',
						name: 'QueryWrapper - Request Timed Out',
					})
					return
				}

				if (error.response.status === 401 || error.response.status === 403) {
					queryClient.clear()
					queryClient.cancelQueries()

					useGlobalStore.setState({ token: null })
					const keys = storage.getAllKeys()
					for (const key of keys) {
						if (key === 'name' || key === 'email') continue
						storage.remove({ key })
					}
					toast.error('Session expired, please login again!')
					return

					// router.replace('/(auth)/signin')
				}

				if (error.message.includes('timed out')) {
					toast.error('Error processing your request, please try again!')
					captureError({
						error,
						type: 'FATAL',
						name: 'QueryWrapper - Request Timed Out',
					})
					return
				}

				if (error.response.status === 502 || error.response.status === 500) {
					toast.error(
						'We are having issues processing your request, please try again later!'
					)
					queryClient.cancelQueries()
					captureError({
						error,
						type: 'FATAL',
						name: 'QueryWrapper - Throwing Error Code 502 or 500',
					})
					return
				}
				// console.log('error', error)

				toast.error(error.message || 'Something went wrong')
			},
		},
	},
})

type QueryWrapperProps = {
	children:
		| React.ReactElement<unknown, string | React.JSXElementConstructor<unknown>>
		| Iterable<React.ReactNode>
		| React.ReactPortal
}

export const QueryWrapper = ({ children }: QueryWrapperProps) => {
	const onAppStateChange = (status: AppStateStatus) => {
		if (IS_NATIVE) {
			focusManager.setFocused(status === 'active')
		}
	}

	// refetch on network changes
	React.useEffect(() => {
		return onlineManager.setEventListener(setOnline => {
			return NetInfo.addEventListener(state => {
				setOnline(!!state.isConnected)
			})
		})
	}, [])

	// refetch on app focus
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		const subscription = AppState.addEventListener('change', onAppStateChange)

		return () => subscription.remove()
	}, [])

	return (
		<QueryClientProvider client={queryClient}>
			<QueryErrorResetBoundary>
				{({ reset }) => (
					<ErrorBoundary
						onError={e => {
							captureError({
								error: e,
								type: 'FATAL',
								name: 'ErrorBoundary - !Important',
							})
							reset()
						}}
						FallbackComponent={ErrorFallback}>
						<NetworkBanner />
						<UpdateBanner />

						{children}
					</ErrorBoundary>
				)}
			</QueryErrorResetBoundary>
		</QueryClientProvider>
	)
}
