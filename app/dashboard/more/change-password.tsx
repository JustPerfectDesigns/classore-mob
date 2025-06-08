import { PageHeader } from '@/components/page-header'
import { useChangePasswordMutation } from '@/services/queries/profile'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { ScrollView } from 'react-native'
import * as z from 'zod'

const schema = z
	.object({
		old_password: z
			.string()
			.min(1, { message: 'Old password is required' })
			.trim(),
		new_password: z
			.string()
			.min(1, { message: 'New password is required' })
			.min(8, {
				message: 'Password cannot be less than 8 characters',
			})
			.max(30, { message: 'Password cannot be more than 30 characters' })
			.regex(/(?=.*[A-Z])/, {
				message: 'Must contain at least one uppercase character',
			})
			.regex(/(?=.*[a-z])/, {
				message: 'Must contain at least one lowercase character',
			})
			.regex(/(?=.*\d)/, {
				message: 'Must contain at least one number',
			})
			.regex(/^(?=.*?[#?_!@$%^*-])/, {
				message: 'Must contain at least one special character',
			})
			.trim(),
		confirm_new_password: z
			.string()
			.min(1, { message: 'Confirm new password is required' })
			.min(8, {
				message: 'Password cannot be less than 8 characters',
			})
			.max(30, { message: 'Password cannot be more than 30 characters' })
			.regex(/(?=.*[A-Z])/, {
				message: 'Must contain at least one uppercase character',
			})
			.regex(/(?=.*[a-z])/, {
				message: 'Must contain at least one lowercase character',
			})
			.regex(/(?=.*\d)/, {
				message: 'Must contain at least one number',
			})
			.regex(/^(?=.*?[#?_!@$%^*-])/, {
				message: 'Must contain at least one special character',
			})
			.trim(),
	})
	.superRefine((values, ctx) => {
		if (values.new_password !== values.confirm_new_password) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: 'Passwords do not match',
				path: ['confirm_new_password'],
			})
		}
	})

type ChangePasswordFormValues = z.infer<typeof schema>

const ResetPassword = () => {
	const { control, reset, handleSubmit } = useForm<ChangePasswordFormValues>({
		defaultValues: {
			old_password: '',
			new_password: '',
			confirm_new_password: '',
		},
	})

	const { mutate, isPending } = useChangePasswordMutation()
	const onChangePassword = (data: ChangePasswordFormValues) => {
		const { confirm_new_password, ...reset } = data
		mutate(reset)
	}

	return (
		<View className='flex-1 bg-weak'>
			<ScrollView contentContainerClassName='pb-safe-offset-16'>
				<PageHeader title='Change Your Password' />
				<View className='gap-3 p-6'>
					<View className='p-4 rounded-xl gap-5 bg-white'>
						<Input
							control={control}
							name='old_password'
							label='Current Password'
							placeholder='name@email.com'
							type='password'
						/>
						<Input
							control={control}
							name='new_password'
							label='New Password'
							placeholder='name@email.com'
							type='password'
						/>
						<Input
							control={control}
							name='confirm_new_password'
							label='Confirm New Password'
							placeholder='name@email.com'
							type='password'
						/>
					</View>
				</View>
			</ScrollView>

			<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
				<Button
					disabled={isPending}
					onPress={() => reset()}
					variant='outline'
					className='flex-1'>
					Reset Changes
				</Button>
				<Button
					disabled={isPending}
					onPress={handleSubmit(onChangePassword)}
					className='flex-1'>
					{isPending ? <Spinner /> : 'Save Changes'}
				</Button>
			</View>
		</View>
	)
}

export default ResetPassword