import { Image } from '@/ui/image'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import { Pressable } from 'react-native'

export const BackBtn = () => {
	const router = useRouter()

	const goBack = () => {
		if (router.canGoBack()) {
			router.back()
		}

		// router.navigate('/onboarding')
	}

	return (
		<Pressable
			onPress={goBack}
			className='flex-row items-center self-start gap-3 py-2 px-3 bg-weak border border-soft-200 rounded-lg'>
			<Image
				source={require('@/assets/icons/chevron-left.svg')}
				className='size-3'
			/>
			<Text className='text-surface'>Back</Text>
		</Pressable>
	)
}