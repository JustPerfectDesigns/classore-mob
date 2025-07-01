import Hero from '@/assets/illustrations/hero'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'

type SliderProps = {
	step: number
}

const steps = [
	{
		id: 1,
		title: 'Choose Your Courses',
		subtitle:
			'Interact with, Select your categories and subjects to begin your learning journey Classore members',
		image: require('@/assets/images/intro-001.png'),
		height: 200,
	},
	{
		id: 2,
		title: 'Test Your Knowledge',
		subtitle:
			'Get started with interactive quizzes designed to challenge and enhance your learning!',
		image: require('@/assets/images/intro-002.png'),
		height: 250,
	},
	{
		id: 3,
		title: 'Community Forum',
		subtitle:
			'Connect, discuss, and learn with peers through engaging forums designed to enhance your learning experience',
		image: require('@/assets/images/intro-003.png'),
		height: 250,
	},
]

export const CarouselItem = ({ step }: SliderProps) => {
	const item = steps[step - 1]

	return (
		<View className='flex-1 px-5 android:py-6 ios:py-3'>
			<Pressable
				hitSlop={16}
				onPress={() => router.navigate('/signup')}
				className='absolute right-5 android:mt-2 bg-white/50 ios:mt-4 top-10 z-50 p-2 rounded-lg'>
				<Text variant='semibold' className='text-sm'>
					Skip Intro
				</Text>
			</Pressable>

			<View className='self-center relative -top-24 opacity-20'>
				<Hero />
			</View>

			<View className='gap-6 -mt-10'>
				<View className='gap-1.5 self-center w-10/12'>
					<Text variant='bold' className='text-2xl capitalize text-surface text-center'>
						{item.title}
					</Text>
					<Text className='text-center text-sm text-sub'>{item.subtitle}</Text>
				</View>

				<Image
					source={item.image}
					contentFit='cover'
					style={{
						width: '100%',
						height: item.height,
						alignSelf: 'center',
					}}
				/>
			</View>
		</View>
	)
}
