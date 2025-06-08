import { SNAP_POINT } from '@/constants/config'
import { capitalizeEachWord } from '@/lib/string'
import {
	useGetProfileQuery,
	useUpdateProfileMutation,
} from '@/services/queries/profile'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { DateTimeInput } from '@/ui/date-time-input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { storage } from '@/utils/storage'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns/format'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { CompleteRegTwoSheet } from './complete-reg-two'

const schema = z.object({
	birthday: z
		.date({ message: 'Please enter your birthday' })
		.transform(d => format(d, 'MM/dd/yyyy')),
})

type FormValues = z.infer<typeof schema>

export const CompleteRegOneSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
			const { data: profile } = useGetProfileQuery()
			const full_name = `${profile?.first_name} ${profile?.last_name}`

			const sheetRef = React.useRef<BottomSheetModal>(null)
			const { control, handleSubmit } = useForm<FormValues>({
				shouldUnregister: true,
				resolver: zodResolver(schema),
				defaultValues: {
					birthday: '',
				},
			})

			const addBirthday = useUpdateProfileMutation()
			const onSubmit = (data: any) => {
				addBirthday.mutate(
					{
						birthday: data.birthday,
					},
					{
						onSuccess: () => {
							sheetRef?.current?.present()
							storage.saveString({
								key: 'complete_reg',
								value: 'TWO',
							})
						},
					}
				)
			}

			return (
				<>
					<BottomSheet
						snapPoints={SNAP_POINT}
						ref={ref}
						className='gap-2'
						variant='secondary'>
						<View className='gap-2 w-5/6'>
							<Text variant='bold' className='text-xl text-surface'>
								Welcome {capitalizeEachWord(full_name ?? '')}, Let’s remember
								your birthday 🎉 ...
							</Text>
							<Text className='text-sub text-sm'>
								We always want to be there for you, even on your birthday, with
								love from Classore .
							</Text>
						</View>

						<View className='gap-4 mt-2'>
							<DateTimeInput
								control={control}
								name='birthday'
								label='Enter your birthday date'
								placeholder='DD-MM-YYYY'
								sheetInput
							/>
						</View>

						<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
							<Button
								onPress={handleSubmit(onSubmit)}
								disabled={addBirthday.isPending}
								className='w-full'>
								{addBirthday.isPending ? <Spinner /> : 'Done'}
							</Button>
						</View>
					</BottomSheet>

					<CompleteRegTwoSheet ref={sheetRef} />
				</>
			)
	}
)
