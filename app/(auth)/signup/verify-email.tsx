import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { AccountCreatedSheet } from '@/components/sheets/account-created'
import { useCountdown } from '@/hooks/use-countdown'
import { formatEmail } from '@/lib/string'
import {
	useResendCodeMutation,
	useVerifyEmailMutation,
} from '@/services/queries/auth'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { OTPInput } from '@/ui/otp-input'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { Image } from 'expo-image'
import { useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { StyleSheet } from 'react-native'
import { toast } from 'sonner-native'
import { z } from 'zod'

const schema = z.object({
	verification_code: z
		.string()
		.min(1, { message: 'Please enter your verification code' })
		.regex(/^[0-9]+$/, { message: 'Must be only digits' })
		.min(4, { message: 'Verification code must be 4 digits' })
		.max(4, { message: 'Verification code must be 4 digits' })
		.trim(),
})

type FormData = z.infer<typeof schema>

const VerifyEmail = () => {
	const bottomSheetRef = React.useRef<BottomSheetModal | null>(null)
	const { email } = useLocalSearchParams<{ email: string }>()
	const { formatted, reset, isActive } = useCountdown({
		minutes: 1,
		autoStart: true,
	})
	const {
		control,
		handleSubmit,
		reset: resetForm,
	} = useForm<FormData>({
		resolver: zodResolver(schema),
		shouldUnregister: true,
	})

	const verifyEmail = useVerifyEmailMutation()
	const onSubmit = (data: FormData) => {
		verifyEmail.mutate(data, {
			onSuccess: () => {
				toast.success('Email verified successfully')
				bottomSheetRef?.current?.present()
			},
		})
	}

	const resendCode = useResendCodeMutation()
	const onResendCode = () => {
		resendCode.mutate(undefined, {
			onSettled: () => {
				reset()
				resetForm()
			},
		})
	}

	return (
		<>
			<Container className='gap-5'>
				<BackBtn />

				<Image
					source={require('@/assets/images/verify-badge.png')}
					style={{ width: 64, height: 64 }}
				/>

				<View className='flex-col gap-1.5'>
					<Text variant='bold' className='text-2xl text-surface'>
						Verify your email address
					</Text>

					<View className='flex-row flex-wrap items-center gap-2'>
						<Text className='text-sm text-sub'>A 6 digit code has been sent to</Text>
						<Text variant='semibold' className='text-sm'>
							{formatEmail(email)}
						</Text>
					</View>
				</View>

				<View className='my-1 bg-weak py-3 px-4 rounded-md'>
					<Text variant='medium' className='text-xs text-soft'>
						NOTE: Please check your spam folder if you don't receive the email..
					</Text>
				</View>

				<View className='my-1'>
					<OTPInput control={control} name='verification_code' />
				</View>

				<View className='flex-col gap-3'>
					<Button
						disabled={resendCode.isPending || verifyEmail.isPending}
						onPress={handleSubmit(onSubmit)}>
						{verifyEmail.isPending ? <Spinner /> : 'Verify'}
					</Button>
					<View className='flex-row items-center justify-center gap-2'>
						<Text className='text-center text-sub text-sm'>Didn’t receive a mail?</Text>

						{isActive ? (
							<View className='flex-row items-center gap-1'>
								<Text className='text-sm'>Resend in </Text>
								<Text className='font-geist-bold text-sm text-secondary-300'>
									{formatted}
								</Text>
							</View>
						) : (
							<Button
								variant='link'
								disabled={resendCode.isPending}
								onPress={onResendCode}
								style={styles.btn}
								className='font-geist-medium border-0 text-sm'>
								{resendCode.isPending ? 'Resending...' : 'Resend'}
							</Button>
						)}
					</View>
				</View>
			</Container>

			<AccountCreatedSheet ref={bottomSheetRef} />
		</>
	)
}

const styles = StyleSheet.create({
	btn: {
		boxShadow: 'none',
	},
})

export default VerifyEmail