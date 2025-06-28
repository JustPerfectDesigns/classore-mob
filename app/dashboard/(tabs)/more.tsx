import { Metrics } from '@/components/metrics'
import { PointsCard } from '@/components/points-card'
import { ReferralCard } from '@/components/referral-card'
import { getInitials } from '@/lib/string'
import { useGetProfileQuery } from '@/services/queries/profile'
import { colors } from '@/theme/colors'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import { router } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const More = () => {
	const bottomHeight = useBottomTabBarHeight()
	const insets = useSafeAreaInsets()

	const { data: profile, isPending } = useGetProfileQuery()

	const full_name = `${profile?.first_name} ${profile?.last_name}`

	if (isPending) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Spinner
					color={colors.primary[300]}
					className='flex-col gap-1.5'
					text='Getting your profile...'
				/>
			</View>
		)
	}

	return (
		<ScrollView
			className='flex-1 bg-weak'
			showsVerticalScrollIndicator={false}
			contentContainerStyle={{
				paddingBottom: bottomHeight + insets.bottom,
			}}>
			<View className='bg-primary-50 px-5 android:py-6 ios:py-3 h-[25%]'>
				<View
					style={{ paddingTop: insets.top }}
					className='flex-row items-center justify-between gap-1 '>
					<Text>More</Text>

					<Pressable
						onPress={() => router.push('/dashboard/more/account-settings')}
						hitSlop={16}
						className='p-1.5'>
						<IconImage
							source={require('@/assets/icons/settings-line.svg')}
							className='size-6'
							tintColor={colors.surface}
						/>
					</Pressable>
				</View>

				{/* <Pressable className='flex-row items-center gap-2 bg-white py-2.5 px-4 rounded-lg self-end mt-auto mb-2'>
					<IconImage
						source={require('@/assets/icons/camera-line.svg')}
						style={{ width: 20, height: 20 }}
					/>
					<Text variant='medium' className='text-soft text-sm'>
						Update Cover
					</Text>
				</Pressable> */}
			</View>
			<View className='px-5 flex-row items-center gap-3 android:py-6 ios:py-3'>
				<Avatar className='rounded-full size-24 border-[3px] border-white ios:-mt-12 android:-mt-16'>
					<AvatarImage
						source={{
							uri: profile?.profile_image ?? '',
						}}
						className='size-24 rounded-full'
					/>
					<AvatarFallback className='text-2xl'>
						{getInitials(full_name ?? 'A')}
					</AvatarFallback>
				</Avatar>

				<View className='ios:-mt-3 android:-mt-6'>
					<Text variant='bold' className='text-surface capitalize'>
						{profile?.first_name
							? `${profile?.first_name} ${profile?.last_name}`
							: 'Anonymous'}
					</Text>
					<Text className='text-sm text-soft leading-tight'>{profile?.email ?? ''}</Text>
				</View>
			</View>
			<PointsCard />
			<View className='px-5 gap-4 mt-6'>
				<View className='flex-row items-center gap-2'>
					<IconImage
						source={require('@/assets/icons/bar-chart.svg')}
						className='size-5'
					/>
					<Text variant='medium' className='text-soft text-sm'>
						My Stats
					</Text>
				</View>

				<View className='p-4 android:pb-safe ios:pb-32 rounded-xl gap-y-4 bg-white'>
					<Metrics />
					{/* <Chart /> */}
					{/* <PerformanceCard /> */}
					<ReferralCard />
				</View>
			</View>
		</ScrollView>
	)
}

export default More
