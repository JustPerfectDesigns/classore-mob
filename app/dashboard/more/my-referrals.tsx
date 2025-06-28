import { GraduateCapIcon } from '@/assets/icons/graduate-cap'
import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { ReferralFooter } from '@/components/referral-footer'
import { ReferralSkeleton } from '@/components/skeletons/referral-skeleton'
import { PLACEHOLDER_DATA } from '@/constants/config'
import {
	type ReferralResp,
	useGetReferralsInfiniteQuery,
} from '@/services/queries/referral'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'

type Referral = ReferralResp['data'][number]

const MyReferrals = () => {
	const { data, isPending, isError } = useGetReferralsInfiniteQuery()
	const referrals = data?.pages.flatMap(page => page.data.data) || []

	const renderItem = React.useCallback(({ item }: ListRenderItemInfo<Referral>) => {
		return (
			<View className='p-4 rounded-xl gap-5 bg-white'>
				<View className='flex-row items-center gap-3'>
					<Avatar className='size-10 rounded-lg'>
						<AvatarImage source={{ uri: item.user_profile_image }} />
						<AvatarFallback className='text-base'>
							{item.user_first_name.charAt(0).toUpperCase()}
						</AvatarFallback>
					</Avatar>

					<View className='flex-1'>
						<Text variant='medium' className='text-sub capitalize text-sm'>
							{item.user_first_name} {item.user_last_name}
						</Text>
						<Text className='text-xs text-soft'>{item.referral_referee_type}</Text>
					</View>

					<Text variant='semibold' className='text-sm ml-auto'>
						+{item.referral_points} points
					</Text>
				</View>
			</View>
		)
	}, [])

	const renderReferralSkeleton = React.useCallback(({ item }: ListRenderItemInfo<Referral>) => {
		return <ReferralSkeleton />
	}, [])

	return (
		<>
			<SystemBars style='dark' />
			<View className='flex-1'>
				<PageHeader title='My Referrals' />
				<List
					// @ts-expect-error
					data={isPending ? PLACEHOLDER_DATA : referrals}
					renderItem={isPending ? renderReferralSkeleton : renderItem}
					contentContainerClassName='gap-3 p-6'
					ListEmptyComponent={
						isError ? (
							<View className='mx-auto flex w-full max-w-96 flex-col items-center justify-center gap-2 p-4'>
								<Text variant='semibold'>Error fetching referrals</Text>
								<Text className='text-sm text-neutral-400'>
									Please refresh the page to try again
								</Text>
							</View>
						) : (
							<EmptyScreen
								title='No Referrals'
								subtitle='You have not referred anyone yet.'
								illustration={<GraduateCapIcon color='#868C98' />}
								className='mt-4'
							/>
						)
					}
				/>
				<ReferralFooter />
			</View>
		</>
	)
}

export default MyReferrals