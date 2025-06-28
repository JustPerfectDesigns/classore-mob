import { useGoogleAuthMutation } from '@/services/queries/auth'
import { View } from '@/ui/lean-view'
import * as AppleAuthentication from 'expo-apple-authentication'
import { usePostHog } from 'posthog-react-native'
import { StyleSheet } from 'react-native'
import { FullScreenLoader } from './fullscreen-loader'

type AuthWithAppleProps = {
	type: 'login' | 'register'
}

export const AuthWithApple = ({ type }: AuthWithAppleProps) => {
	const posthog = usePostHog()
	const googleAuth = useGoogleAuthMutation({ type })
	if (!AppleAuthentication.isAvailableAsync()) {
		return null
	}

	const onAuthWithApple = async () => {
		try {
			const credential = await AppleAuthentication.signInAsync({
				requestedScopes: [
					AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
					AppleAuthentication.AppleAuthenticationScope.EMAIL,
				],
			})
			googleAuth.mutate({
				firstName: credential.fullName?.givenName || 'Anonymous',
				lastName: credential.fullName?.familyName || 'User',
				email: credential.email || '',
				picture: '',
			})
		} catch (e) {
			// @ts-expect-error
			if (e.code === 'ERR_REQUEST_CANCELED') {
				return
			}
			posthog.capture('apple_sign_in_error', {
				type: 'error',
				error: JSON.stringify(e),
			})
		}
	}

	return (
		<View className='flex-1 items-center justify-center'>
			<AppleAuthentication.AppleAuthenticationButton
				buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
				buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
				cornerRadius={5}
				style={styles.button}
				onPress={onAuthWithApple}
			/>

			<FullScreenLoader visible={googleAuth.isPending} />
		</View>
	)
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: 'center',
		justifyContent: 'center',
	},
	button: {
		width: '100%',
		height: 44,
	},
})
