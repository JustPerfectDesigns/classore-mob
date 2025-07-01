
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import { Pressable } from 'react-native'

type PageHeaderProps = {
	title: string
	leftComponent?: React.ReactNode
}

export const PageHeader = ({ title, leftComponent }: PageHeaderProps) => {
	const router = useRouter()

	return (
		<View className='bg-white border-b pt-safe border-b-soft-200'>
			<View className='flex-row items-center gap-4 px-5 android:pt-8 android:pb-6 ios:py-6'>
				<Pressable
					hitSlop={12}
					accessibilityLabel='Go back'
					onPress={() => router.back()}
					className='items-center justify-center bg-weak active:bg-soft-200 rounded-lg self-start gap-3 size-10'>
					<IconImage
						source={require('@/assets/icons/chevron-left.svg')}
						className='size-3'
					/>
				</Pressable>

				<Text variant='bold' className='flex-1 capitalize text-surface'>
					{title}
				</Text>

				{leftComponent}
			</View>
		</View>
	)
}