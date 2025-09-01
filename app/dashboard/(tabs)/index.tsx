import FloatingButtonAi from '@/components/ai/floating-button-ai'
import ModalAiWelcome from '@/components/ai/modal-ai-welcome'
import { Banner } from '@/components/banner'
import { ExplorePopularExams } from '@/components/explore-popular-exams'
import { MyCourses } from '@/components/my-courses'
import { CompleteRegOneSheet } from '@/components/sheets/complete-reg-one'
import { CompleteRegTwoSheet } from '@/components/sheets/complete-reg-two'
import { UpcomingEvents } from '@/components/upcoming-events'
import { useGetNotificationsInfiniteQuery } from '@/services/queries/notifications'
import { useGetProfileQuery } from '@/services/queries/profile'
import { getExamQueryOptions } from '@/services/queries/school'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { SkeletonLoader } from '@/ui/skeleton-loader'
import { Text } from '@/ui/typography'
import { greetUser } from '@/utils/greet-user'
import { storage } from '@/utils/storage'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { usePrefetchQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'
import { ScrollView } from 'react-native-gesture-handler'
import { SafeAreaView } from 'react-native-safe-area-context'

const Dashboard = () => {
	const router = useRouter()
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const aiWelcomeRef = React.useRef<BottomSheetModal>(null)

	usePrefetchQuery(getExamQueryOptions)
	const { data: profile, isPending } = useGetProfileQuery()
	const { data } = useGetNotificationsInfiniteQuery()
	const notifications = data?.pages.flatMap(page => page.data.data) || []
	const complete_reg = storage.getString({ key: 'complete_reg' })
	const userName = profile?.first_name || 'John'

	React.useEffect(() => {
		if (complete_reg === 'ONE' || complete_reg === 'TWO') {
			sheetRef?.current?.present()
			return
		}
	}, [complete_reg])

	const handleAiWelcomeClose = () => {
		aiWelcomeRef.current?.dismiss()
	}

	const handleAiWelcomeGetStarted = () => {
		aiWelcomeRef.current?.dismiss()
		setTimeout(() => {
			router.push('/dashboard/ai-tutor')
		}, 300)
	}

	const handleFloatingButtonPress = () => {
		aiWelcomeRef.current?.present()
	}

	return (
		<>
			<ScrollView
				showsVerticalScrollIndicator={false}
				className='flex-1 bg-weak'
				keyboardDismissMode='on-drag'
				keyboardShouldPersistTaps='always'>
				<SafeAreaView className='flex-1 gap-6 android:py-6 ios:py-3'>
					{/* HEADER */}
					<View className='flex-row items-center w-92vw mx-auto justify-between'>
						<View>
							<Text className='text-xs text-sub capitalize'>{greetUser()}</Text>
							<SkeletonLoader show={isPending}>
								<Text variant='bold' className='text-surface capitalize'>
									{profile?.first_name} {profile?.last_name}
								</Text>
							</SkeletonLoader>
						</View>
						<View className='flex-row items-center gap-2'>
							<Pressable
								hitSlop={12}
								onPress={() => router.push('/dashboard/(home)/leaderboard')}
								accessibilityLabel='Leaderboard'
								className='size-10 rounded-full bg-white items-center justify-center active:opacity-50'>
								<IconImage
									source={require('@/assets/icons/trophy-line.svg')}
									className='size-6'
								/>
							</Pressable>
							<View className='relative'>
								<Pressable
									hitSlop={12}
									onPress={() => router.push('/dashboard/(home)/notifications')}
									accessibilityLabel='Notifications'
									className='size-10 rounded-full bg-white items-center justify-center active:opacity-50'>
									<IconImage
										source={require('@/assets/icons/notification-line.svg')}
										className='size-6'
										tintColor='#20232D'
									/>
								</Pressable>
								{notifications.length ? (
									<View className='size-5 items-center justify-center rounded-full bg-error absolute top-0 right-0 pointer-events-none'>
										<Text variant='bold' className='text-xs text-white'>
											{notifications.length}
										</Text>
									</View>
								) : null}
							</View>
						</View>
					</View>
					<Banner />
					<MyCourses />
					<UpcomingEvents />
					<ExplorePopularExams />
				</SafeAreaView>
			</ScrollView>
			<FloatingButtonAi onPress={handleFloatingButtonPress} />
			<ModalAiWelcome
				ref={aiWelcomeRef}
				onClose={handleAiWelcomeClose}
				onGetStarted={handleAiWelcomeGetStarted}
			/>
			{complete_reg === 'ONE' ? (
				<CompleteRegOneSheet ref={sheetRef} />
			) : complete_reg === 'TWO' ? (
				<CompleteRegTwoSheet ref={sheetRef} />
			) : null}
		</>
	)
}

export default Dashboard
