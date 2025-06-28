import { AuthWithApple } from '@/components/auth-with-apple'
import { AuthWithGoogle } from '@/components/auth-with-google'
import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { GradientRenderer } from '@/components/gradient-renderer'
import { IS_IOS } from '@/constants/platform'
import { useSignUpMutation } from '@/services/queries/auth'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { Image } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { z } from 'zod'

const schema = z.object({
	first_name: z.string().min(1, { message: 'Please enter your first name' }).trim(),
	last_name: z.string().min(1, { message: 'Please enter your last name' }).trim(),
	email: z
		.string()
		.min(1, { message: 'Please enter your email address' })
		.email('Please enter a valid email')
		.trim(),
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
		})
		.trim(),
	referral: z.string().trim().optional(),
	accept_terms: z.literal(true, {
		errorMap: () => ({
			message: 'Please accept the terms & conditions to continue',
		}),
	}),
})

type FormData = z.infer<typeof schema>

const SignUp = () => {
	const { referral } = useLocalSearchParams<{ referral: string }>()
	const { control, handleSubmit } = useForm<FormData>({
		resolver: zodResolver(schema),
		defaultValues: {
			first_name: '',
			last_name: '',
			email: '',
			password: '',
			referral: referral ?? '',
			accept_terms: undefined,
		},
	})

	const register = useSignUpMutation()
	const onSubmit = (data: FormData) => {
		const { accept_terms, ...rest } = data

		register.mutate({
			...rest,
			sign_up_channel: 'DEFAULT',
			user_type: 'STUDENT',
			referral: rest.referral ?? '',
		})
	}

	return (
		<KeyboardAwareScrollView
			bottomOffset={24}
			className='flex-1 bg-white'
			showsVerticalScrollIndicator={false}>
			<Container className='gap-5'>
				<BackBtn />

				<Image source={require('@/assets/images/login-badge.png')} className='size-16' />

				<Text variant='bold' className='text-2xl text-surface'>
					Create your account
				</Text>

				<View className='gap-5'>
					<Input
						control={control}
						name='first_name'
						label='First Name'
						placeholder='John'
					/>
					<Input
						control={control}
						name='last_name'
						label='Last Name'
						placeholder='John'
					/>
					<Input
						control={control}
						name='email'
						label='Email Address'
						placeholder='name@email.com'
					/>
					<Input
						control={control}
						type='password'
						name='password'
						label='Password'
						placeholder='**********'
					/>
					<Input
						control={control}
						name='referral'
						label='Referral ID'
						placeholder='John123ref'
					/>

					<Checkbox
						label='I agree to the terms and conditions'
						control={control}
						name='accept_terms'
					/>

					<Button onPress={handleSubmit(onSubmit)} disabled={register.isPending}>
						{register.isPending ? <Spinner /> : 'Sign Up'}
					</Button>
				</View>

				<Pressable
					onPress={() => router.navigate('/signin')}
					className='flex-row items-center justify-center py-2.5 active:bg-secondary-100 gap-2'>
					<Text className='text-center text-sub'>Already have an account?</Text>
					<Text className='font-geist-medium text-base text-secondary-300'>Log in</Text>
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

				<AuthWithGoogle type='register' />
				{IS_IOS ? <AuthWithApple type='register' /> : null}
			</Container>
		</KeyboardAwareScrollView>
	)
}

export default SignUp
