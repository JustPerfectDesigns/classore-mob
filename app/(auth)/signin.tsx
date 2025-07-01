import { AuthWithApple } from '@/components/auth-with-apple'
import { AuthWithGoogle } from '@/components/auth-with-google'
import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { GradientRenderer } from '@/components/gradient-renderer'
import { IS_IOS } from '@/constants/platform'
import { useLoginMutation } from '@/services/queries/auth'
import type { StoredUser } from '@/services/types'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { storage } from '@/utils/storage'
import { zodResolver } from '@hookform/resolvers/zod'
import { Image } from 'expo-image'
import { Link, router } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { z } from 'zod'

const schema = z.object({
	email: z
		.string()
		.min(1, { message: 'Please enter your email address' })
		.email({ message: 'Please enter a valid email' })
		.trim(),
	password: z
		.string()
		.min(1, { message: 'Please enter your password' })
		.min(8, {
			message: 'Password cannot be less than 8 characters',
		})
		.trim(),
	remember_me: z.boolean().optional(),
})

type FormData = z.infer<typeof schema>

const SignIn = () => {
	const user = storage.get<StoredUser | null>({ key: 'user' })
	const email = storage.getString({ key: 'email' })

	const { control, handleSubmit } = useForm<FormData>({
		defaultValues: {
			email: email || '',
			password: '',
			remember_me: !!email,
		},
		resolver: zodResolver(schema),
	})

	const login = useLoginMutation()
	const onSubmit = (data: FormData) => {
		const { remember_me, ...rest } = data

		if (remember_me) {
			storage.saveString({
				key: 'email',
				value: rest.email,
			})
		}

		login.mutate(data)
	}

	return (
		<>
			<KeyboardAwareScrollView
				bottomOffset={24}
				className='flex-1 bg-white'
				showsVerticalScrollIndicator={false}>
				<Container className={`gap-5 ${!router.canGoBack() ? 'mt-10' : ''}`}>
					{router.canGoBack() ? <BackBtn /> : null}

					<Image
						source={require('@/assets/images/login-badge.png')}
						style={{ width: 64, height: 64 }}
					/>

					<Text variant='bold' className='text-2xl capitalize text-surface'>
						Welcome Back{user ? `, ${user.first_name}` : ''}
					</Text>

					<View className='gap-5'>
						<Input
							control={control}
							name='email'
							label='Email Address'
							placeholder='name@email.com'
							autoComplete='email'
							textContentType='emailAddress'
						/>

						<Input
							control={control}
							name='password'
							label='Password'
							placeholder='***********'
							type='password'
						/>

						<View className='flex-row items-center gap-2 justify-between'>
							<Checkbox label='Remember Me' control={control} name='remember_me' />

							<Link
								href='/forgot-password'
								className='font-geist-regular text-sm text-secondary-300'>
								Forgot Password ?
							</Link>
						</View>

						<Button onPress={handleSubmit(onSubmit)} disabled={login.isPending}>
							{login.isPending ? <Spinner /> : 'Sign In'}
						</Button>
					</View>

					<Pressable
						onPress={() => router.navigate('/signup')}
						className='flex-row items-center justify-center py-2.5 active:bg-secondary-100 gap-2'>
						<Text className='text-center text-sub'>New User?</Text>
						<Text className='font-geist-medium text-base text-secondary-300'>
							Sign Up
						</Text>
					</Pressable>

					<View className='flex-row items-center gap-6 justify-center'>
						<GradientRenderer
							cssGradients={['linear-gradient(90deg, #FFFFFF 0%, #D0D5DD 100%)']}
							className='w-5/12 h-[1px]'
						/>
						<Text className='text-center'>Or</Text>
						<GradientRenderer
							cssGradients={['linear-gradient(90deg, #FFFFFF 0%, #D0D5DD 100%)']}
							className='w-5/12 h-[1px] rotate-180'
						/>
					</View>

					<AuthWithGoogle type='login' />
					{IS_IOS ? <AuthWithApple type='login' /> : null}
				</Container>
			</KeyboardAwareScrollView>
		</>
	)
}

export default SignIn
