import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { useForgotPasswordMutation } from '@/services/queries/auth'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { Image } from 'expo-image'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { z } from 'zod'

const schema = z.object({
	email_or_phone_number: z
		.string()
		.min(1, { message: 'Please enter your email' })
		.email({ message: 'Please enter a valid email' })
		.trim(),
})

type FormData = z.infer<typeof schema>

const ForgotPassword = () => {
	const { control, handleSubmit } = useForm<FormData>({
		resolver: zodResolver(schema),
		defaultValues: {
			email_or_phone_number: '',
		},
	})

	const forgotPassword = useForgotPasswordMutation()
	const onSubmit = (data: FormData) => {
		forgotPassword.mutate(data)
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
					Forgot Password
				</Text>

				<Input
					control={control}
					name='email_or_phone_number'
					label='Email Address'
					placeholder='name@email.com'
				/>

				<View className='pt-3'>
					<Button
						onPress={handleSubmit(onSubmit)}
						disabled={forgotPassword.isPending}>
						{forgotPassword.isPending ? <Spinner /> : 'Next'}
					</Button>
					{/* <Button variant='link'>Cancel</Button> */}
				</View>
			</Container>
		</KeyboardAwareScrollView>
	)
}

export default ForgotPassword