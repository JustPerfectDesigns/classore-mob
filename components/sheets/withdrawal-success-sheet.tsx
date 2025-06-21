import { SNAP_POINT } from '@/constants/config'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import * as React from 'react'

type WithdrawalSuccessSheetProps = {
	amount: string
}

export const WithdrawalSuccessSheet = React.forwardRef<
	BottomSheetModal,
	WithdrawalSuccessSheetProps
>((props, ref) => {
	const router = useRouter()

	const onPress = () => {
		router.navigate('/dashboard/(tabs)')
		// @ts-expect-error
		ref?.current?.close()
	}

	return (
		<BottomSheet
			backdropPress={onPress}
			stackBehavior='replace'
			snapPoints={SNAP_POINT}
			ref={ref}
			className='gap-2'>
			<Image
				source={require('@/assets/images/success-badge.png')}
				style={{ width: 64, height: 64 }}
			/>

			<Text variant='bold' className='text-2xl w-5/6 text-surface'>
				Success
			</Text>

			<View className='flex-row flex-wrap items-center gap-x-2'>
				<Text>
					A sum of NGN {props.amount} is on it’s way to your account Refer and earn more
					on Classore.
				</Text>
			</View>

			<View className='pt-4 mb-[45]'>
				<Button onPress={onPress}>Go To Dashboard</Button>
			</View>
		</BottomSheet>
	)
})
