import Hero from '@/assets/illustrations/hero'
import { GradientRenderer } from '@/components/gradient-renderer'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Link, router } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'

const Onboarding = () => {
	return (
		<>
			<SystemBars style='dark' />
			<GradientRenderer
				className='flex-1 px-4 py-10 pb-safe'
				cssGradients={[
					'linear-gradient(0deg, #ffffff, #ffffff)',
					'linear-gradient(180deg, rgba(111, 66, 193, 0.12) 0%, rgba(246, 127, 54, 0.12) 100%)',
				]}>
				{/* <Container> */}
				<View className='gap-8 items-center justify-center flex-1'>
					<Hero />

					<View className='flex-col gap-2 w-5/6'>
						<Text variant='bold' className='text-center text-2xl text-surface'>
							Welcome to Classore!
						</Text>
						<Text className='text-center text-sm text-sub'>
							Get access to interactive lessons, quizzes, and rewards personalized for
							your learning journey
						</Text>
					</View>
				</View>

				<View className='flex-col gap-2 android:pb-safe-offset-2'>
					<Link href='/signup' asChild>
						<Button>Get Started</Button>
					</Link>

					<Pressable
						onPress={() => router.replace('/signin')}
						className='flex-row items-center justify-center active:opacity-70 p-4 gap-1.5'>
						<Text className='text-sub'>Already have an account?</Text>
						<Text className='font-geist-medium text-secondary-300'>Log in</Text>
					</Pressable>
				</View>
				{/* </Container> */}
			</GradientRenderer>
		</>
	)
}



export default Onboarding