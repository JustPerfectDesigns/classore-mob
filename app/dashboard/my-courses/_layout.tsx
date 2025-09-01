import { Stack } from 'expo-router'

export default function MyCoursesLayout() {
	return (
		<Stack
			screenOptions={{
				headerShown: false,
			}}>
			<Stack.Screen name="[course]" />
			<Stack.Screen name="course/[id]/index" />
			<Stack.Screen name="course/[id]/quiz" />
		</Stack>
	)
}