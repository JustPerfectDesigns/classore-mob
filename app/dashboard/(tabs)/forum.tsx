import { Text } from '@/ui/typography'
import * as React from 'react'
import { ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const Forum = () => {

	return (
		<ScrollView className='flex-1 bg-weak'>
			<SafeAreaView className=' px-5 gap-2 android:py-6 ios:py-3'>
				<Text className='text-4xl text-center font-geist-bold'>
					Module Coming..
				</Text>
			</SafeAreaView>
		</ScrollView>
	)
}

export default Forum