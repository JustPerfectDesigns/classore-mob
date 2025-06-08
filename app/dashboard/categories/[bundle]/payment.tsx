import { BackBtn } from '@/components/back-btn'
import { SuccessSheet } from '@/components/sheets/success'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'
import { SafeAreaView } from 'react-native-safe-area-context'
import { WebView, type WebViewNavigation } from 'react-native-webview'

type CheckoutProps = {
	payment_link: string
	exam_bundle: string
}

const Payment = () => {
	const queryClient = useQueryClient()
	const { exam_bundle, payment_link } = useLocalSearchParams<CheckoutProps>()
	const sheetRef = React.useRef<BottomSheetModal>(null)

	const handleWebViewNavigationStateChange = (state: WebViewNavigation) => {
		if (
			state.url.startsWith('https://classore.com/') &&
			state.url.includes('trxref')
		) {
			// hopefully shows that the payment was successful. redirect to success page
			sheetRef.current?.present()
			queryClient.invalidateQueries()
			return
		}
	}

	return (
		<>
			<SystemBars style='dark' />

			<SafeAreaView className='flex-1 gap-2 bg-white'>
				<View className='px-5'>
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
							<Text className='text-sm pt-1 w-1/2 text-center'>
								Please wait while we redirect you to the payment page...
							</Text>
						</View>
					)}
				/>
			</SafeAreaView>

			<SuccessSheet ref={sheetRef} exam_bundle={exam_bundle} />
		</>
	)
}

export default Payment
