import { SNAP_POINT } from '@/constants/config'
import { useSetToken } from '@/store/global'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { storage } from '@/utils/storage'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import * as React from 'react'

export const LogoutSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
		const queryClient = useQueryClient()
		const router = useRouter()
		const setToken = useSetToken()

		const logOut = async () => {
			setToken(null)
			const keys = storage.getAllKeys()
			for (const key of keys) {
				if (key === 'name' || key === 'email') continue
				storage.remove({ key })
			}

			queryClient.clear()
			queryClient.cancelQueries()
			router.replace('/(auth)/signin')
		}

		return (
			<BottomSheet ref={ref} className='gap-2' snapPoints={SNAP_POINT}>
				<Image
					source={require('@/assets/images/logout-badge.png')}
					style={{ width: 64, height: 64 }}
				/>

				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Log Out?
				</Text>

				<View className='p-4 mb-4 rounded-lg bg-weak'>
					<Text className='text-soft'>
						Are you sure you want to log out this account?
					</Text>
				</View>

				<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
					<Button
						// @ts-expect-error
						onPress={() => ref?.current?.dismiss()}
						variant='outline'
						className='flex-1'>
						Cancel
					</Button>
					<Button className='flex-1' onPress={logOut}>
						Log Out
					</Button>
				</View>
			</BottomSheet>
		)
	}
)