import { Buffer } from 'buffer'

import '@/polyfills/abort-controller-polyfill'

import { useCheckForUpdate } from '@/hooks/use-check-for-updates'
import { AppNavigator } from '@/navigators/app-navigator'
import { QueryWrapper } from '@/services/query-wrapper'
import { useHasStoreHydrated, useToken } from '@/store/global'
import { initCrashReporting } from '@/utils/crash-reporting'
import { NotificationService } from '@/utils/notification'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import * as Sentry from '@sentry/react-native'
import { isRunningInExpoGo } from 'expo'
import { useNavigationContainerRef } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context'
import { Toaster } from 'sonner-native'
import '../styles/global.css'
import '../utils/ignore-warnings'

global.Buffer = Buffer

SplashScreen.preventAutoHideAsync()
SplashScreen.setOptions({
	duration: 1000,
	fade: true,
})

GoogleSignin.configure({
	iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
	webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
	scopes: ['profile', 'email'],
})

if (__DEV__) {
	require('../devtool/reactroton-config')
}

export const unstable_settings = {
	initialRouteName: 'index',
}

initCrashReporting()
const navigationIntegration = Sentry.reactNavigationIntegration({
	enableTimeToInitialDisplay: !isRunningInExpoGo(),
})

const AppWrapperLayout = () => {
	const ref = useNavigationContainerRef()
	const hasHydrated = useHasStoreHydrated()
	const { checkForUpdate } = useCheckForUpdate()
	const token = useToken()

	const registerNotification = async () => {
		if (!token) return

		const initialized = await NotificationService.initialize()
		if (initialized) {
			const token = await NotificationService.getToken()
			if (token) {
				await NotificationService.sendTokenToBackend(token)
			}

			// Setup message handlers
			const unsubscribe = NotificationService.setupMessageHandlers()

			// Cleanup function
			return unsubscribe
		}
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const onLayoutRootView = React.useCallback(async () => {
		await checkForUpdate()

		if (hasHydrated) {
			await registerNotification()
			SplashScreen.hide()
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [hasHydrated])

	React.useEffect(() => {
		if (ref) {
			navigationIntegration.registerNavigationContainer(ref)
		}
	}, [ref])

	if (!hasHydrated) {
		return null
	}

	return (
		<GestureHandlerRootView onLayout={onLayoutRootView} style={{ flex: 1 }}>
			<KeyboardProvider>
				<BottomSheetModalProvider>
					<QueryWrapper>
						<SystemBars style='dark' />
						<SafeAreaProvider initialMetrics={initialWindowMetrics}>
							<AppNavigator />
						</SafeAreaProvider>
					</QueryWrapper>
				</BottomSheetModalProvider>
				<Toaster
					theme='light'
					richColors
					duration={5000}
					toastOptions={{
						titleStyle: {
							fontFamily: 'Geist-Medium',
							fontSize: 13,
							lineHeight: 20,
						},
						descriptionStyle: {
							fontFamily: 'Geist-Regular',
							fontSize: 11.5,
							lineHeight: 15,
							opacity: 0.8,
						},
					}}
					gap={10}
					visibleToasts={1}
				/>
			</KeyboardProvider>
		</GestureHandlerRootView>
	)
}

export default Sentry.wrap(AppWrapperLayout)
