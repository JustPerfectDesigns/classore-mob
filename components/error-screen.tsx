import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { router } from 'expo-router'

type ErrorScreenProps = {
	onRetry?: () => void
	title?: string
	subtitle?: string
	hasFooter?: boolean
}

export const ErrorScreen = ({
	onRetry,
	title,
	subtitle,
	hasFooter,
}: ErrorScreenProps) => {
	return (
		<View className='bg-weak flex-1 py-safe justify-center gap-1 w-92vw mx-auto items-center'>
			<Text variant='medium' className='text-lg'>
				{title ?? 'Something went horribly wrong 😰'}
			</Text>
			<Text className='text-sm text-center text-sub'>
				{subtitle ??
					'Our developers have been notified and are working on fixing the issue.  In the meantime, you can close and reopen the app or try again and also check your network.'}
			</Text>

			{hasFooter && (
				<View className='flex-row gap-4 mt-4'>
					<Button className='w-32' onPress={onRetry}>
						Try again
					</Button>
					{router.canGoBack() ? (
						<Button
							className='w-32'
							variant='outline'
							onPress={() => router.back()}>
							Go back
						</Button>
					) : null}
				</View>
			)}
		</View>
	)
}
