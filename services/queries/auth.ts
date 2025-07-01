import { useAuthStore, useSetAuthStore } from '@/store/auth'
import { useSetToken } from '@/store/global'
import type { ApiNode } from '@/types'
import { storage } from '@/utils/storage'
import { useMutation } from '@tanstack/react-query'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { toast } from 'sonner-native'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'

export type UserProps = ApiNode & {
	user_details: {
		id: string
		createdOn: string
		updatedOn: string
		updatedBy: string
		deletedOn: string
		deletedBy: string
		isDeleted: boolean
		isBlocked: boolean
		first_name: string
		last_name: string
		email: string
		phone_number: string
		password: string
		description: string
		access_token: string
		referral_code: string
		profile_image: string
		is_verified: boolean
		chosen_study_plan: boolean
		user_type: string
		wallet_id: string
		leaderboard_id: string
		sign_up_channel: string
		my_wards: Array<string>
		parent: string
		birthday: string
		classore_points: number
		ranking: number
		quiz_points: number
		streak: number
		referrals: number
		time_line: Array<{
			id: string
			createdOn: string
			updatedOn: string
			isDeleted: boolean
			isBlocked: boolean
			user_id: string
			exam_type: string
			chosen_bundle: string
			subjects: Array<{
				id: string
				name: string
			}>
			end_date: string
			status: string
			is_paid: boolean
			amount_paid: number
			exam_bundle_details: {
				id: string
				name: string
			}
			exam: {
				id: string
				name: string
			}
			renewal_amount: number
		}>
		wallet: {
			id: string
			user_id: string
			admin_id: string
			current_balance: number
			currency: string
		}
	}
}

// <-- LOGIN -->
type SignInPayload = {
	email: string
	password: string
}
const authSignIn = async (payload: SignInPayload) => {
	return await api
		.post(endpoints.auth.signin, {
			json: payload,
		})
		.json<ApiResponse<UserProps['user_details']>>()
}
export const useLoginMutation = () => {
	// set temporary token so that it doesn't redirect to the dashboard
	const setAuthData = useSetAuthStore()
	const setToken = useSetToken()

	return useMutation({
		mutationKey: [endpoints.auth.signin],
		mutationFn: authSignIn,
		onSuccess: data => {
			if (data.data.user_type !== 'STUDENT') {
				toast.error('You are not a student!', {
					description:
						'You can only sign in as a student, to sign in as a parent, please use our website!',
				})
				return
			}

			if (!data.data.is_verified) {
				setAuthData({
					temp_token: data.data.access_token,
				})
				toast.success('Verify your email to complete registration', {
					description: 'Please check your email to verify your account',
				})
				router.navigate({
					pathname: '/signup/verify-email',
					params: {
						email: data.data.email.trim(),
					},
				})
				return
			}

			if (!data.data.chosen_study_plan) {
				setAuthData({
					temp_token: data.data.access_token,
				})
				toast.success('Choose your study plan', {
					description: 'Please choose your study plan to complete registration',
				})
				router.navigate('/signup/studying-for')
				return
			}

			// Remove name from storage
			storage.remove({ key: 'user' })

			// toast.success('Sign in successful!')
			setToken(data.data.access_token)

			// Used on the login page as, "Welcome back, name"
			storage.save({
				key: 'user',
				value: {
					id: data.data.id,
					first_name: data.data.first_name,
					last_name: data.data.last_name,
					email: data.data.email,
				},
			})

			if (!data.data.birthday) {
				storage.saveString({
					key: 'complete_reg',
					value: 'ONE',
				})
			} else if (!data.data.parent) {
				storage.saveString({
					key: 'complete_reg',
					value: 'TWO',
				})
			}

			router.replace('/dashboard/(tabs)')
		},
		onError: error => {
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
			toast.error(error.message)
		},
	})
}

// <-- REGISTER -->
type SignUpPayload = {
	first_name: string
	last_name: string
	email: string
	sign_up_channel: 'DEFAULT' | 'GOOGLE'
	password: string
	user_type: 'STUDENT' | 'PARENT'
	referral: string
}
const authSignUp = async (payload: SignUpPayload) => {
	return await api
		.post(endpoints.auth.signup, {
			json: payload,
		})
		.json<ApiResponse<UserProps>>()
}
export const useSignUpMutation = () => {
	const setAuthData = useSetAuthStore()

	return useMutation({
		mutationKey: [endpoints.auth.signup],
		mutationFn: authSignUp,
		onSuccess: data => {
			toast.success('Sign Up successful!', {
				description: 'Please check your email to verify your account',
			})

			setAuthData({
				temp_token: data.data.user_details.access_token,
			})
			router.navigate({
				pathname: '/signup/verify-email',
				params: {
					email: data.data.user_details.email.trim(),
				},
			})
		},
	})
}

// <-- VERIFY EMAIL -->
type VerifyEmailDto = {
	verification_code: string
}
const authVerifyEmail = async (payload: VerifyEmailDto) => {
	const access_token = useAuthStore.getState().temp_token

	return await api
		.post(endpoints.auth.verify, {
			json: payload,
			headers: {
				Authorization: `Bearer ${access_token}`,
			},
		})
		.json<ApiResponse<UserProps>>()
}
export const useVerifyEmailMutation = () => {
	return useMutation({
		mutationKey: [endpoints.auth.verify],
		mutationFn: authVerifyEmail,
		onSuccess: () => {},
	})
}

// <-- FORGOT PASSWORD --->
type ForgotPasswordDto = {
	email_or_phone_number: string
}
const authForgotPassword = async (payload: ForgotPasswordDto) => {
	return await api
		.post(endpoints.auth.forgot_password, {
			json: payload,
		})
		.json<ApiResponse<null>>()
}
export const useForgotPasswordMutation = () => {
	return useMutation({
		mutationKey: [endpoints.auth.forgot_password],
		mutationFn: authForgotPassword,
		onSuccess: (data, variable) => {
			toast.success('OTP sent successfully!', {
				description: 'Please check your email to verify your account',
			})
			router.navigate({
				pathname: '/forgot-password/verify-email',
				params: {
					email: variable.email_or_phone_number.trim(),
				},
			})
		},
	})
}

// <-- RESET PASSWORD --->
interface ResetPasswordDto {
	otp: string
	new_password: string
}
const authResetPassword = async (payload: ResetPasswordDto) => {
	return await api
		.put(endpoints.auth.reset_password, {
			json: payload,
		})
		.json<ApiResponse<null>>()
}
export const useResetPasswordMutation = () => {
	return useMutation({
		mutationKey: [endpoints.auth.reset_password],
		mutationFn: authResetPassword,
		onError: error => {
			toast.error(error.message)
		},
		onSuccess: () => {
			toast.success('Password reset successful!', {
				description: 'You can now sign in with your new password',
			})
			router.replace('/signin')
		},
	})
}

// <-- RESEND CODE --->
const resend = async () => {
	const access_token = useAuthStore.getState().temp_token

	return await api
		.get(endpoints.auth.resend_code, {
			...(access_token && {
				headers: {
					Authorization: `Bearer ${access_token}`,
				},
			}),
		})
		.json<ApiResponse<null>>()
}
export const useResendCodeMutation = () => {
	return useMutation({
		mutationKey: [endpoints.auth.resend_code],
		mutationFn: resend,
	})
}

// <-- VET STUDY PACK -->
type VetStudyPackPayload = {
	vettings: Array<{
		chosen_bundle: string
		subject_length: number
	}>
}
type VetStudyPackResp = {
	summary: {
		base_amount: number
		number_of_extra_subjects_added: number
		grand_total: number
	}
	vettings: Array<{
		base_amount: number
		allowed_subjects: number
		allow_extra_subjects: string
		number_of_extra_subjects_added: number
		grand_total: number
	}>
}
const vetStudyPack = async (payload: VetStudyPackPayload) => {
	return await api
		.post(endpoints.auth.vet_study_pack, {
			json: payload,
		})
		.json<ApiResponse<VetStudyPackResp>>()
}
export const useVetStudyPack = () => {
	return useMutation({
		mutationKey: [endpoints.auth.vet_study_pack],
		mutationFn: vetStudyPack,
		onSuccess: () => {
			// fake
			// toast.success('Your study timeline has been created!')
		},
	})
}

// <-- GOOGLE SIGN IN -->
type GoogleAuthPayload = {
	firstName: string
	lastName: string
	email: string
	picture?: string
}
const googleAuth = async (payload: GoogleAuthPayload) => {
	return await api
		.post(endpoints.auth.google_auth, {
			json: payload,
		})
		.json<ApiResponse<UserProps['user_details']>>()
}
export const useGoogleAuthMutation = ({ type }: { type: 'login' | 'register' }) => {
	const setToken = useSetToken()
	const setAuthData = useSetAuthStore()

	return useMutation({
		mutationKey: [endpoints.auth.google_auth],
		mutationFn: googleAuth,
		onSuccess: data => {
			if (!data.data.chosen_study_plan) {
				setAuthData({
					temp_token: data.data.access_token,
				})
				const toastTitle =
					type === 'register' ? 'Welcome to Classore!' : 'Choose your study plan'
				toast.success(toastTitle, {
					description: 'Please choose your study plan to complete registration',
				})
				router.navigate('/signup/studying-for')
				return
			}

			// Remove name from storage
			storage.remove({ key: 'user' })

			// toast.success('Sign in successful!')
			setToken(data.data.access_token)

			// Used on the login page as, "Welcome back, name"
			storage.save({
				key: 'user',
				value: {
					id: data.data.id,
					first_name: data.data.first_name,
					last_name: data.data.last_name,
					email: data.data.email,
				},
			})
			if (data.data.birthday === null) {
				storage.saveString({
					key: 'complete_reg',
					value: 'ONE',
				})
			} else if (data.data.parent === null) {
				storage.saveString({
					key: 'complete_reg',
					value: 'TWO',
				})
			}

			router.replace('/dashboard/(tabs)')
		},
		onError: error => {
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
			toast.error(error.message)
		},
	})
}
