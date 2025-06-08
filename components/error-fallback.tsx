import { Button } from '@/ui/button'
import { Text } from '@/ui/typography'
import type { FallbackComponentProps } from 'react-native-error-boundary'
import { SafeAreaView } from 'react-native-safe-area-context'

const isDev = __DEV__

export const ErrorFallback = ({
	resetError,
	error,
}: FallbackComponentProps) => {
	return (
		<SafeAreaView className='flex-1 py-5 px-8 gap-2 justify-center bg-red-50'>
			<Text className='text-9xl leading-none pt-4'>🥺</Text>
			<Text variant='extrabold' className='text-4xl w-96 text-red-600'>
				Oops! Something went wrong
			</Text>
			<Text className='text-base text-sub w-96'>
				Our developers have been notified and are working on fixing the issue.
				In the meantime, you can close and reopen the app or try again.
			</Text>

			{isDev && error ? <Text>{error.toString()}</Text> : null}

			<Button className='w-full mt-8' onPress={resetError}>
				Try again
			</Button>
		</SafeAreaView>
	)
}