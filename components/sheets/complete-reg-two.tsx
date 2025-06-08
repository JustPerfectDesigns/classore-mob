import { useAddMyGuardianMutation } from '@/services/queries/profile'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const schema = z.object({
	first_name: z
		.string()
		.min(1, { message: 'Please enter guardian first name' })
		.trim(),
	last_name: z
		.string()
		.min(1, { message: 'Please enter guardian last name' })
		.trim(),
	phone_number: z
		.string()
		.min(1, { message: 'Please enter guardian phone number' })
		.trim(),
	email: z
		.string()
		.min(1, { message: 'Please enter guardian email address' })
		.email({ message: 'Please enter a valid email' })
		.trim(),
	// .or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

const SNAP_POINTS = ['80%']

export const CompleteRegTwoSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
		const { control, handleSubmit } = useForm<FormValues>({
			shouldUnregister: true,
			resolver: zodResolver(schema),
			defaultValues: {
				first_name: '',
				last_name: '',
				phone_number: '',
				email: '',
			},
		})

		const addGuardian = useAddMyGuardianMutation()
		const onSubmit = (data: FormValues) => {
			addGuardian.mutate(data, {
				onSuccess: () => {
					// @ts-expect-error
					ref?.current.close()
				},
			})
		}

		return (
			<BottomSheet
				ref={ref}
				snapPoints={SNAP_POINTS}
				stackBehavior='replace'
				className='gap-2'
				variant='secondary'>
				<View className='gap-2 w-5/6'>
					<Text variant='bold' className='text-xl text-surface'>
						One last thing...
					</Text>

					<Text className='text-sub text-sm'>
						We’d love to keep contact with you always, Kindly enter your
						guardians/parent information below
					</Text>
				</View>

				<View className='gap-4 mt-2'>
					<Input
						control={control}
						name='first_name'
						label='Guardian First Name'
						placeholder='John'
						sheetInput
					/>

					<Input
						control={control}
						name='last_name'
						label='Guardian Last Name'
						placeholder='John'
						sheetInput
					/>

					<Input
						control={control}
						name='phone_number'
						label='Guardian Phone Number'
						placeholder='08123456789'
						maxLength={11}
						sheetInput
						keyboardType='number-pad'
					/>

					<Input
						control={control}
						name='email'
						label='Guardian Email Address (Optional)'
						placeholder='name@email.com'
						sheetInput
						keyboardType='email-address'
					/>
				</View>

				<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4 mt-4'>
					<Button
						onPress={handleSubmit(onSubmit)}
						disabled={addGuardian.isPending}
						className='flex-1'>
						{addGuardian.isPending ? <Spinner /> : 'Done'}
					</Button>
				</View>
			</BottomSheet>
		)
	}
)