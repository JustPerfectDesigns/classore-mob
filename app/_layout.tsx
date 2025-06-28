import '@/polyfills/abort-controller-polyfill'

import { useCheckForUpdate } from '@/hooks/use-check-for-updates'
import { AppNavigator } from '@/navigators/app-navigator'
import { QueryWrapper } from '@/services/query-wrapper'
import { useHasStoreHydrated, useToken } from '@/store/global'
import { NotificationService } from '@/utils/notification'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { GoogleSignin } from '@react-native-google-signin/google-signin'
import * as SplashScreen from 'expo-splash-screen'
import { PostHogProvider } from 'posthog-react-native'
import * as React from 'react'
import { LogBox } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context'
import { Toaster } from 'sonner-native'
import '../styles/global.css'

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
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	require('../devtool/reactroton-config')
}

LogBox.ignoreLogs([
	"[react-native-gesture-handler] Seems like you're using an old API with gesture components, check out new Gestures system!",
])

export const unstable_settings = {
	initialRouteName: 'index',
}

const AppWrapperLayout = () => {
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
			registerNotification()
			SplashScreen.hide()
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [hasHydrated])

	if (!hasHydrated) {
		return null
	}

	return (
		<GestureHandlerRootView onLayout={onLayoutRootView} style={{ flex: 1 }}>
			<PostHogProvider
				apiKey={process.env.EXPO_PUBLIC_POSTHOG_API_KEY}
				autocapture={true}
				options={{
					host: 'https://us.i.posthog.com',
				}}>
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
			</PostHogProvider>
		</GestureHandlerRootView>
	)
}

export default AppWrapperLayout
