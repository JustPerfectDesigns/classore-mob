import { SNAP_POINT } from '@/constants/config'
import { fetchProfileQueryOptions } from '@/services/queries/profile'
import { useAuthStore, useResetAuthStore } from '@/store/auth'
import { useSetToken } from '@/store/global'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { storage } from '@/utils/storage'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useQueryClient } from '@tanstack/react-query'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import * as React from 'react'

type RegSuccessSheetProps = {
	exam_bundle: string
}

export const RegSuccessSheet = React.forwardRef<
	BottomSheetModal,
	RegSuccessSheetProps
>((props, ref) => {
	const queryClient = useQueryClient()
	const router = useRouter()
	const temp_token = useAuthStore(state => state.temp_token)
	const reset = useResetAuthStore()
	const setToken = useSetToken()

	const onNavigate = () => {
		setToken(temp_token)
		storage.saveString({
			key: 'complete_reg',
			value: 'ONE',
		})

		router.replace('/dashboard/(tabs)')

		setTimeout(() => {
			reset()
			queryClient.prefetchQuery(fetchProfileQueryOptions)
		}, 1000)
	}

	return (
		<BottomSheet backdropPress={onNavigate} snapPoints={SNAP_POINT} ref={ref} className='gap-2'>
			<Image
				source={require('@/assets/images/success-badge.png')}
				style={{ width: 64, height: 64 }}
			/>

			<Text variant='bold' className='text-2xl w-5/6 text-surface'>
				Success
			</Text>

			<View className='flex-row flex-wrap items-center gap-x-2'>
				<Text className='text-soft'>Your payment for</Text>
				<Text variant='bold' className='text-main uppercase'>
					"{props.exam_bundle} Exam Prep Bundle”
				</Text>
				<Text className='text-soft'>was successful</Text>
			</View>

			<View className='pt-4 mb-[45]'>
				<Button onPress={onNavigate}>Go to Dashboard</Button>
			</View>
		</BottomSheet>
	)
})