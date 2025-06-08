import { IconImage } from '@/ui/image'
import { Text } from '@/ui/typography'
import { Pressable } from 'react-native'

// if am sending just the token, how would u know if hte person is registered with us??

export const SigninWithGoogle = () => {
	return (
		<Pressable className='flex-row items-center justify-center gap-4 px-4 py-3  bg-weak rounded-lg'>
			<IconImage
				source={require('@/assets/icons/google.svg')}
				style={{
					width: 16,
					height: 16,
				}}
			/>
			<Text>Continue with Google</Text>
		</Pressable>
	)
}
