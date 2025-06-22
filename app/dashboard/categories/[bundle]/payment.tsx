import { BackBtn } from '@/components/back-btn'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WebView, type WebViewNavigation } from 'react-native-webview'

type CheckoutProps = {
	payment_link: string
	exam_bundle: string
}

const Payment = () => {
	const { exam_bundle, payment_link } = useLocalSearchParams<CheckoutProps>()

	const handleWebViewNavigationStateChange = (state: WebViewNavigation) => {
		if (state.url.startsWith('https://classore.com/') && state.url.includes('trxref')) {
			router.replace({
				pathname: '/dashboard/categories/[bundle]/payment-success',
				params: {
					bundle: exam_bundle,
				},
			})
			return
		}
	}

	return (
		<SafeAreaView className='flex-1 bg-white'>
			<View className='px-5 pt-safe pb-4'>
				<BackBtn />
			</View>

			<WebView
				source={{ uri: payment_link }}
				onNavigationStateChange={handleWebViewNavigationStateChange}
				style={{ flex: 1, backgroundColor: '#fff' }}
				startInLoadingState
				renderLoading={() => (
					<View className='absolute top-0 left-0 right-0 bottom-0 flex-col items-center justify-center'>
						<Spinner size='large' />
						<Text className='text-sm text-primary-300 pt-1 w-1/2 text-center'>
							Please wait while we redirect you to the payment page...
						</Text>
					</View>
				)}
			/>
		</SafeAreaView>
	)
}

export default Payment
