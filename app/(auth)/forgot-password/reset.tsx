import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { useResetPasswordMutation } from '@/services/queries/auth'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { Image } from 'expo-image'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { z } from 'zod'

const schema = z
	.object({
		password: z
			.string()
			.min(1, { message: 'Please enter your password' })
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
			}),
		confirm_password: z
			.string()
			.min(1, { message: 'Please enter your password again' })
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
			}),
	})
	.superRefine(({ password, confirm_password }, ctx) => {
		if (password !== confirm_password) {
			ctx.addIssue({
				code: 'custom',
				message: 'Passwords do not match',
				path: ['confirm_password'],
			})
		}
	})

type FormData = z.infer<typeof schema>

const Reset = () => {
	const params = useLocalSearchParams<{ otp: string }>()
	const { control, handleSubmit } = useForm<FormData>({
		resolver: zodResolver(schema),
		defaultValues: {
			password: '',
			confirm_password: '',
		},
	})

	const resetPassword = useResetPasswordMutation()
	const onSubmit = (data: FormData) => {
		resetPassword.mutate({
			otp: params.otp,
			new_password: data.password,
		})
	}

	return (
		<KeyboardAwareScrollView
			bottomOffset={24}
			className='flex-1 bg-white'
			showsVerticalScrollIndicator={false}>
			<Container className='gap-5'>
				<BackBtn />

				<Image
					source={require('@/assets/images/password-badge.png')}
					style={{ width: 64, height: 64 }}
				/>

				<Text variant='bold' className='text-2xl text-surface'>
					Reset your password
				</Text>

				<Input
					control={control}
					name='password'
					label='New Password'
					placeholder='name@email.com'
					type='password'
				/>
				<Input
					control={control}
					name='confirm_password'
					label='Confirm New Password'
					placeholder='name@email.com'
					type='password'
				/>

				<View className='pt-3'>
					<Button
						onPress={handleSubmit(onSubmit)}
						disabled={resetPassword.isPending}>
						{resetPassword.isPending ? <Spinner /> : 'Reset Password'}
					</Button>
				</View>
			</Container>
		</KeyboardAwareScrollView>
	)
}

export default Reset