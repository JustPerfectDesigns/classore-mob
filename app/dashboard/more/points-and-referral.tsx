import { EmptyScreen } from '@/components/empty-screen'
import { GradientRenderer } from '@/components/gradient-renderer'
import { ReferralFooter } from '@/components/referral-footer'
import { WithdrawalHistoryCard } from '@/components/withdrawal-history-card'
import { formatCurrency } from '@/lib/number'
import {
	useGetReferralPointsQuery,
	useGetWithdrawalsInfiniteQuery,
} from '@/services/queries/referral'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { SkeletonLoader } from '@/ui/skeleton-loader'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'

const PointsAndReferral = () => {
	const router = useRouter()

	const { data: points, isPending } = useGetReferralPointsQuery()

	const { data, isPending: withdrawalsPending } =
		useGetWithdrawalsInfiniteQuery({
			txn_status: 'SUCCESSFUL',
		})
	const withdrawals = data?.pages.flatMap(page => page.data.data) || []

	return (
		<>
			<SystemBars style='light' />
			<View className='flex-1 bg-weak'>
				<ScrollView className='flex-1'>
					<GradientRenderer
						cssGradients={[
							'linear-gradient(90deg, #6F42C1 0%, #341F5B 100%)',
							'linear-gradient(270deg, rgba(111, 66, 193, 0.016) -14.29%, rgba(254, 237, 227, 0.4) )',
						]}
						className='pt-safe'>
						<View className='px-5 py-8 gap-6'>
							<View className='flex-row items-center gap-3'>
								<Pressable
									onPress={() => router.back()}
									className='flex-row self-start gap-3 size-8 items-center justify-center bg-[rgba(255,255,255,0.1)] rounded-lg'>
									<IconImage
										source={require('@/assets/icons/chevron-left.svg')}
										className='size-3'
										tintColor='white'
									/>
								</Pressable>
								<Text variant='bold' className='text-white'>
									Points and Referral
								</Text>
							</View>

							<View className='items-center justify-center pt-10'>
								<View className='size-11 rounded-full items-center justify-center bg-[rgba(255,255,255,0.1)]'>
									<IconImage
										source={require('@/assets/icons/coins.svg')}
										className='size-6'
									/>
								</View>

								<SkeletonLoader width={100} show={isPending}>
									<Text variant='bold' className='text-3xl text-white pt-3'>
										{points?.data.total_available_points || 0} Points
									</Text>
								</SkeletonLoader>

								<View className='flex-row items-center gap-1 pt-0.5'>
									<Text className='text-xs text-center text-soft-200'>
										Your Points equals
									</Text>
									<SkeletonLoader show={isPending}>
										<Text
											variant='medium'
											className='text-xs text-center text-white'>
											{formatCurrency(
												points?.data.total_converted_points || 0
											)}
										</Text>
									</SkeletonLoader>
								</View>
							</View>

							<Pressable
								onPress={() => router.push('/dashboard/more/withdrawal')}
								className='flex-row items-center px-4 py-3 gap-2 justify-center rounded-lg bg-[rgba(255,255,255,0.15)]'>
								<Text variant='semibold' className='text-white'>
									Withdraw Funds
								</Text>
							</Pressable>
						</View>
					</GradientRenderer>

					<View className='p-6 gap-4'>
						<View className='gap-2'>
							<View className='flex-row items-center gap-2'>
								<IconImage
									source={require('@/assets/icons/download.svg')}
									className='size-5'
									tintColor='#868C98'
								/>
								<Text variant='medium' className='text-soft text-sm'>
									Withdrawal History
								</Text>

								{withdrawals.length > 0 && (
									<Pressable
										className='ml-auto'
										onPress={() =>
											router.navigate('/dashboard/more/withdrawal-history')
										}>
										<Text className='text-secondary-300 text-sm'>See All</Text>
									</Pressable>
								)}
							</View>

							<View className='p-4 rounded-xl bg-white mt-2'>
								{withdrawalsPending ? (
									<View className='flex-1 items-center gap-1 justify-center'>
										<Spinner color={colors.primary[300]} />
										<Text className='text-sm text-primary-300'>
											Getting withdrawal history...
										</Text>
									</View>
								) : withdrawals.length ? (
									withdrawals.map((withdrawal, index) => (
										<WithdrawalHistoryCard
											key={withdrawal.withdrawal_id}
											item={withdrawal}
											index={index}
											totalWithdrawals={withdrawals.length}
										/>
									))
								) : (
									<EmptyScreen
										title='No Withdrawals'
										subtitle='You have not made any withdrawals yet.'
										illustration={
											<IconImage
												source={require('@/assets/icons/coins.svg')}
												className='size-10'
												tintColor={colors.surface}
											/>
										}
										className='mt-4'
									/>
								)}
							</View>
						</View>

						<Pressable
							onPress={() => router.push('/dashboard/more/my-referrals')}
							className='flex-row items-center gap-3 p-4 rounded-xl active:opacity-50 bg-white'>
							<IconImage
								source={require('@/assets/icons/user-add.svg')}
								className='size-6'
								tintColor='#868C98'
							/>
							<Text variant='semibold' className='text-soft'>
								My Referrals
							</Text>

							<IconImage
								source={require('@/assets/icons/chevron-right.svg')}
								className='size-3 ml-auto'
							/>
						</Pressable>
					</View>
				</ScrollView>

				<ReferralFooter />
			</View>
		</>
	)
}

export default PointsAndReferral
