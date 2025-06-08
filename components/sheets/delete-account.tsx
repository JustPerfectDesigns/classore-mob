import { deleteAccountReasons } from '@/constants/others'
import { useDeleteAccountMutation } from '@/services/queries/others'
import { useGetProfileQuery } from '@/services/queries/profile'
import { useSetToken } from '@/store/global'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Select } from '@/ui/select'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { storage } from '@/utils/storage'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner-native'
import { z } from 'zod'

const snapPoint = ['70%']

const schema = z.object({
	reason_for_account_delete: z.string().min(1, 'Please select a reason'),
	other_info: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export const DeleteAccountSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
		const queryClient = useQueryClient()
		const setToken = useSetToken()
		const { data: profile } = useGetProfileQuery()
		const { control, handleSubmit } = useForm<FormData>({
			shouldUnregister: true,
			resolver: zodResolver(schema),
			defaultValues: {
				reason_for_account_delete: '',
				other_info: '',
			},
		})

		const { mutate, isPending } = useDeleteAccountMutation()
		const onDeleteAccount = (data: FormData) => {
			mutate(
				{
					id: profile?.id || '',
					reason_for_account_delete: `${data.reason_for_account_delete} | ${data.other_info}`,
				},
				{
					onSuccess: () => {
						toast.success('Account deleted successfully!', {
							description:
								'We are sorry to see you go! Thank you for using Classore.',
						})
						setToken(null)
						storage.clear()
						queryClient.clear()
						router.replace('/(auth)/signin')
					},
				}
			)
		}

		return (
			<BottomSheet
				enableDismissOnClose={!isPending}
				snapPoints={snapPoint}
				ref={ref}
				className='gap-2'
				variant='destructive'>
				<Image
					source={require('@/assets/images/delete-badge.png')}
					style={{ width: 64, height: 64 }}
				/>

				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Delete Account
				</Text>

				<Text className='text-soft'>
					Kindly note that deleting your account is an irreversible action and
					Classore will not be held responsible for regarding your data.
				</Text>

				<View className='py-4 gap-4'>
					<Select
						control={control}
						label='Why are you deleting your account?'
						name='reason_for_account_delete'
						options={deleteAccountReasons}
						sheetLabel='Select Reason'
					/>

					<Input
						control={control}
						name='other_info'
						label='Other Information'
						placeholder='Describe other information here'
						multiline={true}
						numberOfLines={4}
						sheetInput
						className='android:align-top min-h-24'
					/>
				</View>

				<View className='flex-row gap-4 border-t border-t-soft-200 pt-4'>
					<Button
						disabled={isPending}
						onPress={handleSubmit(onDeleteAccount)}
						className='flex-1 bg-error'>
						{isPending ? <Spinner /> : 'Delete Account'}
					</Button>
				</View>
			</BottomSheet>
		)
	}
)

