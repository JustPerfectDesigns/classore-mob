import { useGoogleAuthMutation } from '@/services/queries/auth'
import { IconImage } from '@/ui/image'
import { Text } from '@/ui/typography'
import {
	GoogleSignin,
	isErrorWithCode,
	isSuccessResponse,
	statusCodes,
} from '@react-native-google-signin/google-signin'
import { usePostHog } from 'posthog-react-native'
import { Pressable } from 'react-native'
import { toast } from 'sonner-native'
import { FullScreenLoader } from './fullscreen-loader'

type AuthWithGoogleProps = {
	type: 'login' | 'register'
}

export const AuthWithGoogle = ({ type }: AuthWithGoogleProps) => {
	const posthog = usePostHog()
	const googleAuth = useGoogleAuthMutation({ type })

	const handleGoogleSignIn = async () => {
		try {
			await GoogleSignin.hasPlayServices()
			const response = await GoogleSignin.signIn()

			if (isSuccessResponse(response)) {
				googleAuth.mutate({
					firstName: response.data.user.givenName || 'Anonymous',
					lastName: response.data.user.familyName || 'User',
					email: response.data.user.email || '',
					picture: response.data.user.photo || '',
				})
				return
			}
		} catch (error) {
			if (isErrorWithCode(error)) {
				posthog.capture('google_sign_in_error', {
					type: 'error',
					status_code: error.code,
					message: error.message,
					error: JSON.stringify(error),
				})

				switch (error.code) {
					case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
						toast.error('Play services not available or outdated', {
							description:
								'Please update your play services or login with email and password',
						})
						break
					case statusCodes.SIGN_IN_CANCELLED:
						toast.error('Sign in cancelled', {
							description: 'Please try again later',
						})
						break
					case statusCodes.SIGN_IN_REQUIRED:
						toast.error('Sign in required', {
							description: 'Please try again later',
						})
						break
					case statusCodes.IN_PROGRESS:
						toast.error('Sign in in progress', {
							description: 'Please try again later',
						})
						break
					default:
						toast.error('Something went wrong', {
							description: 'Please try again later',
						})
						break
				}
			} else {
				posthog.capture('google_sign_in_error', {
					type: 'error',
					message: 'Not related to google',
					error: JSON.stringify(error),
				})
				toast.error('Something went wrong', {
					description: 'Please try again later',
				})
			}
		} finally {
			await GoogleSignin.signOut()
		}
	}
	return (
		<>
			<Pressable
				onPress={handleGoogleSignIn}
				className='flex-row items-center justify-center gap-4 px-4 py-3 active:bg-soft-200 rounded-lg'>
				<IconImage
					source={require('@/assets/icons/google.svg')}
					style={{
						width: 16,
						height: 16,
					}}
				/>
				<Text variant='medium' className='text-surface text-lg'>
					Continue with Google
				</Text>
			</Pressable>

			<FullScreenLoader visible={googleAuth.isPending} />
		</>
	)
}
