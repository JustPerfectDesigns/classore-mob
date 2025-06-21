import { useGetAccountDetailsQuery } from '@/services/queries/referral'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { WithdrawalSuccessSheet } from './withdrawal-success-sheet'

const SNAP_POINT = ['63%']

export const WithdrawalSheet = React.forwardRef<BottomSheetModal, unknown>((props, ref) => {
	const sheetRef = React.useRef<BottomSheetModal>(null)

	const { data: accountDetails } = useGetAccountDetailsQuery()

	return (
		<>
			<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-4'>
				<Image
					source={require('@/assets/images/download-badge.png')}
					style={{ width: 64, height: 64 }}
				/>

				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Withdrawal Summary
				</Text>

				<View className='p-4 mb-4 gap-5 rounded-lg bg-weak'>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Points</Text>
						<Text variant='bold' className='text-sub text-sm'>
							100
						</Text>
					</View>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Amount (Naira)</Text>
						<Text variant='bold' className='text-sub text-sm'>
							100
						</Text>
					</View>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Recipient's Bank</Text>
						<Text variant='bold' className='text-sub text-sm'>
							{accountDetails?.at(0)?.bank_detail_bank_name}
						</Text>
					</View>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Recipient's Account Number</Text>
						<Text variant='bold' className='text-sub capitalize text-sm'>
							{accountDetails?.at(0)?.bank_detail_account_number}
						</Text>
					</View>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Recipient's Account Name</Text>
						<Text variant='bold' className='text-sub capitalize text-sm'>
							{accountDetails?.at(0)?.bank_detail_account_name}
						</Text>
					</View>
					<View className='flex-row justify-between gap-4'>
						<Text className='text-sub text-sm'>Date and Time</Text>
						<Text variant='bold' className='text-sub text-sm'>
							{new Date().toLocaleString()}
						</Text>
					</View>
				</View>

				<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
					<Button onPress={() => sheetRef.current?.present()} className='flex-1'>
						Withdraw
					</Button>
				</View>
			</BottomSheet>

			<WithdrawalSuccessSheet ref={sheetRef} amount='100' />
		</>
	)
})
