import { BackBtn } from '@/components/back-btn'
import { RegSuccessSheet } from '@/components/sheets/reg-success'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const PaymentSuccess = () => {
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const { bundle } = useLocalSearchParams<{ bundle: string }>()
	const queryClient = useQueryClient()

	React.useEffect(() => {
		sheetRef.current?.present()
		queryClient.invalidateQueries()
	}, [queryClient])

	return (
		<SafeAreaView className='flex-1 bg-white'>
			<View className='px-5 pt-safe pb-4'>
				<BackBtn />
			</View>

			<View className='flex-1 items-center justify-center'>
				<Text className='text-2xl font-geist-bold text-primary-300'>
					Payment Successful
				</Text>

				<RegSuccessSheet ref={sheetRef} exam_bundle={bundle} />
			</View>
		</SafeAreaView>
	)
}

export default PaymentSuccess
