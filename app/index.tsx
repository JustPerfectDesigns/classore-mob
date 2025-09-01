import { Buffer } from 'buffer'


import { CarouselItem } from '@/components/carousel-item'
import { GradientRenderer } from '@/components/gradient-renderer'
import { Button } from '@/ui/button'
import { Carousel, type CarouselRef } from '@/ui/carousel'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, View } from 'react-native'

global.Buffer = Buffer

const Index = () => {
	const router = useRouter()
	const ref = React.useRef<CarouselRef | null>(null)

	return (
		<GradientRenderer
			className='flex-1'
			cssGradients={[
				'linear-gradient(0deg, #ffffff, #ffffff)',
				'linear-gradient(180deg, rgba(111, 66, 193, 0.12) 0%, rgba(246, 127, 54, 0.12) 100%)',
			]}>
			<Carousel ref={ref} pagingEnabled className='pb-20 items-center justify-center'>
				<CarouselItem step={1} />
				<CarouselItem step={2} />
				<CarouselItem step={3} />
			</Carousel>

			<View className='flex-col mt-auto pb-safe-offset-6 gap-2 px-5'>
				<Button
					onPress={() => {
						if (ref.current?.state.activePageIndex === 2) {
							router.navigate('/signup')
							return
						}

						ref?.current?.scrollToNext()
					}}>
					Next
				</Button>

				<Pressable
					onPress={() => router.replace('/signin')}
					className='flex-row items-center justify-center active:bg-secondary-200 py-2.5 gap-1.5'>
					<Text className='text-sub'>Already have an account?</Text>
					<Text className='font-geist-medium text-secondary-300'>Log in</Text>
				</Pressable>
			</View>
		</GradientRenderer>
	)
}

export default Index
