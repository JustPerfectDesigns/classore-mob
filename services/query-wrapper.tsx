import { ErrorFallback } from '@/components/error-fallback'
import { NetworkBanner } from '@/components/network-banner'
import { IS_NATIVE } from '@/constants/platform'
import NetInfo from '@react-native-community/netinfo'
import {
	QueryClient,
	QueryClientProvider,
	QueryErrorResetBoundary,
	focusManager,
	onlineManager,
} from '@tanstack/react-query'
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
				if (
					error?.response?.status === 400 ||
					error?.response?.status === 401
				) {
					return false
				}

				return failureCount <= 1
			},
		},
		mutations: {
			onSuccess: (data: any) => {
				toast.success(data?.message)
			},
			onError: error => {
				if (error.name === 'TimeoutError') {
					toast.error('Something went wrong, please try again.')
					return
				}

				toast.error(error.message || 'Something went wrong')
			},
		},
	},
})

type QueryWrapperProps = {
	children:
		| React.ReactElement<any, string | React.JSXElementConstructor<any>>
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
					<ErrorBoundary onError={reset} FallbackComponent={ErrorFallback}>
						<NetworkBanner />
						{children}
					</ErrorBoundary>
				)}
			</QueryErrorResetBoundary>
		</QueryClientProvider>
	)
}