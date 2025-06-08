import { useToken } from '@/store/global'
import { Stack } from 'expo-router'

export const AppNavigator = () => {
	const token = useToken()

	return (
		<Stack
			screenOptions={{
				headerShown: false,
			}}>
			<Stack.Protected guard={!token}>
				<Stack.Screen name='index' />
				<Stack.Screen name='(auth)' />
			</Stack.Protected>

			<Stack.Protected guard={!!token}>
				<Stack.Screen name='dashboard/(tabs)' />
			</Stack.Protected>
		</Stack>
	)
}
