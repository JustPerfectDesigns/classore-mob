import { DashboardContainer } from '@/components/dashboard-container'
import { LogoutSheet } from '@/components/sheets/logout'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'

const AccountSettings = () => {
	const logoutSheetRef = React.useRef<BottomSheetModal>(null)
	const router = useRouter()

	const openSheet = () => {
		logoutSheetRef.current?.present()
	}

	return (
		<>
			<DashboardContainer title='Account Settings' className='gap-4'>
				<View className='bg-white rounded-xl p-3 gap-2'>
					<Pressable
						onPress={() => router.push('/dashboard/more/profile')}
						className='flex-row active:bg-gray-50 rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/user-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-soft'>
							My Profile
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
						/>
					</Pressable>

					{/* <Pressable
						onPress={() => router.push('/dashboard/more/notification-settings')}
						className='flex-row active:bg-gray-50 rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/notification-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-soft'>
							Notifications Settings
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
						/>
					</Pressable> */}

					<Pressable
						onPress={() => router.push('/dashboard/more/change-password')}
						className='flex-row active:bg-gray-50 rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/lock-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-soft'>
							Change Password
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
						/>
					</Pressable>

					<Pressable
						onPress={() => router.push('/dashboard/more/points-and-referral')}
						className='flex-row active:bg-gray-50 rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/user-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-soft'>
							Points and Referral
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
						/>
					</Pressable>

					<Pressable
						onPress={() => router.push('/dashboard/more/bank-details')}
						className='flex-row active:bg-gray-50 rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/bank-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-soft'>
							Bank Details
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
						/>
					</Pressable>
				</View>

				<View className='bg-white rounded-xl px-3 py-1 gap-2'>
					<Pressable
						onPress={openSheet}
						className='flex-row rounded-lg items-center px-2.5 py-3 justify-between gap-3'>
						<IconImage
							source={require('@/assets/icons/logout-circle-line.svg')}
							className='size-6'
						/>

						<Text variant='medium' className='flex-1 text-sm text-[#DF1C41]'>
							Log Out
						</Text>

						<IconImage
							source={require('@/assets/icons/chevron-right.svg')}
							className='size-3'
							tintColor='#DF1C41'
						/>
					</Pressable>
				</View>
			</DashboardContainer>

			<LogoutSheet ref={logoutSheetRef} />
		</>
	)
}

export default AccountSettings