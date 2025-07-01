import { getOrdinal } from '@/lib/number'
import { useGetProfileQuery } from '@/services/queries/profile'
import { Button } from '@/ui/button'
import { Carousel, type CarouselRef } from '@/ui/carousel'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Link, router } from 'expo-router'
import * as React from 'react'
import { StyleSheet } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { GradientRenderer } from './gradient-renderer'

export const Banner = () => {
	const ref = React.useRef<CarouselRef | null>(null)
	const { data } = useGetProfileQuery()

	return (
		<>
			<SystemBars style='dark' />

			<Carousel
				autoplay
				loop
				ref={ref}
				className='h-[200] items-center justify-center'
				dotContainerStyles={{
					marginTop: 16,
				}}>
				{/* Card 1 */}
				<GradientRenderer
					cssGradients={[
						'linear-gradient(-270deg, rgba(229, 215, 255, 0.05) 0%, #FFFFFF 83.66%)',
					]}
					style={styles.card}
					className='p-6 gap-2 min-h-52 w-92vw mx-auto rounded-2xl self-center bg-white'>
					<Text variant='semibold'>My Learning</Text>
					<Text className='text-sm text-sub w-4/5'>
						You haven’t started your learning yet, let’s get started with JAMB
						Mathematics this morning
					</Text>

					<Button
						onPress={() => router.navigate('/dashboard/my-courses')}
						className='w-48 bg-main mt-auto'
						textClassName='font-geist-semibold text-sm'>
						Start Learning
					</Button>

					<IconImage
						source={require('@/assets/illustrations/learning.svg')}
						contentFit='contain'
						className='w-60 h-52 absolute -right-2 -bottom-10'
					/>
				</GradientRenderer>

				<GradientRenderer
					cssGradients={['linear-gradient(270deg, #FEEDE3 0%, #FFFFFF 83.66%)']}
					style={styles.card}
					className='p-6 gap-3 min-h-52 w-92vw mx-auto rounded-2xl self-center bg-white'>
					<Text variant='semibold'>Daily Challenge</Text>

					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/tick-circle.svg')}
							className='size-4'
						/>
						<Text className='text-sm text-sub'>Score 70% in any quiz</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/tick-circle.svg')}
							className='size-4'
						/>
						<Text className='text-sm text-sub'>Complete 3 chapters in Maths</Text>
					</View>
					<View className='flex-row items-center gap-2'>
						<IconImage
							source={require('@/assets/icons/tick-circle.svg')}
							className='size-4'
						/>
						<Text className='text-sm text-sub'>Score 70% and higher in any quiz </Text>
					</View>

					{/* <Link
						href='/dashboard/(home)/'
						suppressHighlighting
						className='text-sm text-secondary-300 underline'>
						Claim 10 points
					</Link> */}

					<IconImage
						source={require('@/assets/illustrations/solar-system.svg')}
						contentFit='contain'
						className='w-40 h-full absolute right-0 top-0'
					/>
				</GradientRenderer>

				<GradientRenderer
					cssGradients={[
						'linear-gradient(270deg, rgba(229, 215, 255, 0.05) 0%, #FFFFFF 83.66%)',
					]}
					style={styles.card}
					className='p-6 gap-4 min-h-52 w-92vw mx-auto rounded-2xl self-center bg-white'>
					<Text variant='semibold'>Leaderboard</Text>
					<Text className='text-sm text-sub w-4/5'>
						Complete Quizzes with high accuracy to rank higher and earn point rewards
					</Text>

					<View className='flex-row items-center gap-2'>
						<Text className='text-sm text-sub'>Position:</Text>
						<Text variant='bold' className='text-sm'>
							{getOrdinal(data?.ranking ?? 0)}
						</Text>
					</View>

					<Link
						href='/dashboard/(home)/leaderboard'
						suppressHighlighting
						className='text-sm text-primary-300 underline'>
						View Leaderboard
					</Link>

					<IconImage
						source={require('@/assets/illustrations/trophy.svg')}
						contentFit='contain'
						className='w-52 h-48 absolute right-0 -bottom-10'
					/>
				</GradientRenderer>
			</Carousel>
		</>
	)
}

const styles = StyleSheet.create({
	card: {
		boxShadow: '1px 5px 34.8px 0px rgba(0, 0, 0, 0.05)',
		position: 'relative',
		overflow: 'hidden',
	},
})
