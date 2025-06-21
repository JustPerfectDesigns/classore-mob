import { SNAP_POINT } from '@/constants/config'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { Image } from 'expo-image'
import { useRouter } from 'expo-router'
import * as React from 'react'

type SuccessSheetProps = {
	exam_bundle: string
}

export const SuccessSheet = React.forwardRef<BottomSheetModal, SuccessSheetProps>((props, ref) => {
	const router = useRouter()

	const onPress = () => {
		router.navigate('/dashboard/(tabs)/my-courses')
			// @ts-expect-error
			ref?.current?.close()
		}

	return (
		<BottomSheet backdropPress={onPress} snapPoints={SNAP_POINT} ref={ref} className='gap-2'>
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
				<Button onPress={onPress}>See My Courses</Button>
			</View>
		</BottomSheet>
	)
})