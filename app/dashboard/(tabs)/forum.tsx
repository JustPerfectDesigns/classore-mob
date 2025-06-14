import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const Forum = () => {
	return (
		<SafeAreaView className='bg-weak gap-2 flex-1'>
			<View className='flex-1 items-center justify-center android:py-6 ios:py-3 w-92vw mx-auto'>
				<Text className='text-4xl text-center text-primary-300 font-geist-bold'>
					Module Coming..
				</Text>
			</View>
		</SafeAreaView>
	)
}

export default Forum
