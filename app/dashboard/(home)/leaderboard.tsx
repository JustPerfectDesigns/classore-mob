import { BundleTab } from '@/components/bundle-tab'
import { PageHeader } from '@/components/page-header'
import { capitalize, getInitials } from '@/lib/string'
import { useGetLeaderboardQuery } from '@/services/queries/others'
import {
	useGetExamBundlesQuery,
	useGetExamsQuery,
} from '@/services/queries/school'
import type { leaderboardResp } from '@/services/queries/types'
import { colors } from '@/theme/colors'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { LinearGradient } from '@/ui/linear-gradient'
import { SkeletonLoader } from '@/ui/skeleton-loader'
import { Spinner } from '@/ui/spinner'
import { Tabs } from '@/ui/tabs'
import { Text } from '@/ui/typography'
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list'
import * as React from 'react'
import { RefreshControl } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const getPositionIcon = (index: number) => {
	switch (index) {
		case 0:
			return (
				<IconImage source={require('@/assets/icons/gold-award.svg')} className='size-7' />
			)
		case 1:
			return (
				<IconImage source={require('@/assets/icons/silver-award.svg')} className='size-7' />
			)
		case 2:
			return (
				<IconImage source={require('@/assets/icons/bronze-award.svg')} className='size-7' />
			)
		default:
			return (
				<View className='bg-weak size-7 rounded-full items-center justify-center'>
					<Text variant='medium' className='text-sm text-sub'>
						{index + 1}
					</Text>
				</View>
			)
	}
}

const getPositionGradient = (index: number) => {
	switch (index) {
		case 0:
			return 'linear-gradient(-90deg, #FFFFFF 0%, rgba(244, 209, 87, 0.1) 79.87%)'
		case 1:
			return 'linear-gradient(90deg, #F4F4F4 0%, rgba(221, 225, 225, 0) 79.87%)'
		case 2:
			return 'linear-gradient(90deg, rgba(154, 103, 26, 0.19) 0%, rgba(221, 225, 225, 0) 100%)'
		default:
			return 'linear-gradient(90deg, #ffffff 0%, rgba(221, 225, 225, 0) 79.87%)'
	}
}

type LeaderboardInfo = leaderboardResp['data'][number]

const Leaderboard = () => {
	const { top } = useSafeAreaInsets()
	const [refreshing, setRefreshing] = React.useState(false)

	const { data: exams } = useGetExamsQuery()
	const examsData = exams?.map(item => item.examination_name) || []
	const [examTab, setExamTab] = React.useState(examsData[0] ?? '')

	const exam_id = exams?.find(
		exam => exam.examination_name === examTab
	)?.examination_id

	const { data: bundles, isPending: isExamBundlesPending } =
		useGetExamBundlesQuery({
			exam_id: exam_id,
		})
	const bundleData = bundles?.map(item => item.examinationbundle_name) || []
	const [bundleTab, setBundleTab] = React.useState(bundleData[0] ?? '')

	const bundle_id = bundles?.find(
		bundle => bundle.examinationbundle_name === bundleTab
	)?.examinationbundle_id

	const {
		data: leaderboard,
		isPending: isLeaderboardPending,
		refetch,
		isError,
	} = useGetLeaderboardQuery({
		examination: exam_id,
		examination_bundle: bundle_id,
	})

	// FIX_ME: if its the only item, it does not render well
	const renderItem = React.useCallback(
		({ item, index }: ListRenderItemInfo<LeaderboardInfo>) => {
			const first_child = index === 0
			// @ts-expect-error
			const last_child = index === leaderboard?.data.length - 1
			const full_name = `${capitalize(item.user_first_name ?? '')} ${capitalize(item.user_last_name ?? '')}`

			// check if item is the only child

			return (
				<View
					className={`px-4 bg-white w-92vw mx-auto justify-center ${first_child ? 'pt-2' : last_child ? 'pb-6 rounded-b-lg' : ''}`}>
					<View
						className={`border border-soft-200 p-3 ${first_child ? 'rounded-t-lg border-b-0' : last_child ? 'border-b rounded-b-lg' : 'border-b-0'}`}>
						<LinearGradient
							cssGradient={getPositionGradient(index)}
							className='flex-row items-center bg-white p-3 gap-3 rounded-xl'>
							{getPositionIcon(index)}

							<View className='flex-1 flex-row items-center gap-2'>
								{/* <Image
									source={
										item.user_profile_image
											? { uri: item.user_profile_image }
											: require('@/assets/images/course-001.png')
									}

								/> */}
								<Avatar className='size-11 rounded-lg'>
									<AvatarImage
										source={{
											uri: item.user_profile_image,
										}}
										className='size-11 rounded-lg'
									/>
									<AvatarFallback className='text-base'>
										{getInitials(full_name)}
									</AvatarFallback>
								</Avatar>

								<View>
									<Text variant='semibold' className='text-sm'>
										{capitalize(item.user_first_name ?? '')}{' '}
										{capitalize(item.user_last_name ?? '')}
									</Text>
									<Text className='text-sm text-soft'>Lagos</Text>
								</View>

								<View className='ml-auto flex-row items-center gap-2 py-2 px-3 border border-soft-200 rounded-xl'>
									<View className='size-2 bg-sub rounded-full' />

									<Text className='text-sm text-sub'>
										{item.leaderboard_points} Pts
									</Text>
								</View>
							</View>
						</LinearGradient>
					</View>
				</View>
			)
		},
		[leaderboard?.data.length]
	)

	const onRefresh = React.useCallback(async () => {
		setRefreshing(true)

		await refetch()

		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetch])

	if (isError) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Text variant='medium'>Something went horribly wrong 😰</Text>
				<Text className='text-xs text-sub'>
					Please try again by leaving and coming back
				</Text>
			</View>
		)
	}

	return (
		<View className='flex-1 bg-weak'>
			<SystemBars style='dark' />
			<PageHeader title='Leaderboard' />
			<FlashList
				data={leaderboard?.data ?? []}
				showsVerticalScrollIndicator={false}
				keyExtractor={item => item.leaderboard_id}
				estimatedItemSize={100}
				renderItem={renderItem}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						tintColor={colors.primary[300]}
						progressBackgroundColor='white'
						progressViewOffset={top}
					/>
				}
				contentContainerClassName='pb-safe-offset-10'
				ListHeaderComponentStyle={{
					gap: 20,
					marginTop: 16,
				}}
				// ListHeaderComponentClassName='gap-5 mt-4'
				ListHeaderComponent={
					<>
						<LinearGradient
							cssGradient=' linear-gradient(270deg, rgba(229, 215, 255, 0.05) 0%, #FFFFFF 83.66%)'
							className='p-10 w-92vw mx-auto max-h-96 rounded-lg overflow-hidden gap-4 border border-soft-200'>
							<Text variant='bold' className='text-center text-2xl text-main'>
								Leaderboard
							</Text>
							<Text className='text-sm text-center text-sub'>
								Explore available categories and unlock your potential. Earn point
								rewards as you learn.
							</Text>

							<Text
								variant='medium'
								className='text-center text-primary-300 underline text-sm pb-6'>
								View my Performance
							</Text>

							<Image
								source={require('@/assets/illustrations/trophy.svg')}
								className='h-full w-full -mb-20'
								contentFit='contain'
							/>
						</LinearGradient>

						<View className='gap-3 w-92vw mx-auto rounded-t-lg p-4 bg-white'>
							<Tabs
								tabs={examsData}
								selectedTab={examTab}
								setSelectedTab={setExamTab}
							/>

							{/* other tabs */}
							<SkeletonLoader show={isExamBundlesPending}>
								<BundleTab
									tabs={bundleData}
									selectedTab={bundleTab}
									setSelectedTab={setBundleTab}
								/>
							</SkeletonLoader>

							{/* <View className="pb-4 pt-2 px-2 border border-soft-200 rounded-md">

							</View> */}
						</View>
					</>
				}
				ListEmptyComponent={
					isLeaderboardPending ? (
						<View className='bg-white rounded-b-lg justify-center items-center p-4 w-92vw mx-auto'>
							<Spinner />
						</View>
					) : !leaderboard.data.length ? (
						<View className='bg-white p-4 rounded-b-lg justify-center items-center w-92vw mx-auto'>
							<Text className='text-sm text-soft'>
								No leaderboard data for the selected category found.
							</Text>
						</View>
					) : null
				}
			/>
		</View>
	)
}

export default Leaderboard
