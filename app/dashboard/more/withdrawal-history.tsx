import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { WithdrawalHistoryCard } from '@/components/withdrawal-history-card'
import {
	type WithdrawalResp,
	useGetWithdrawalsInfiniteQuery,
} from '@/services/queries/referral'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Spinner } from '@/ui/spinner'
import { Tabs } from '@/ui/tabs'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'

const tabs = ['successful', 'pending', 'failed']
type Withdrawal = WithdrawalResp['data'][number]

const WithdrawalHistory = () => {
	const [selectedTab, setSelectedTab] = React.useState(tabs[0])

	const { data, isPending, isError } = useGetWithdrawalsInfiniteQuery({
		txn_status: selectedTab.toUpperCase(),
	})
	const withdrawals = data?.pages.flatMap(page => page.data.data) || []

	const renderItem = React.useCallback(
		({ item, index }: ListRenderItemInfo<Withdrawal>) => {
			return (
				<WithdrawalHistoryCard
					item={item}
					totalWithdrawals={withdrawals.length}
					index={index}
				/>
			)
		},
		[withdrawals.length]
	)

	return (
		<View className='flex-1'>
			<SystemBars style='dark' />
			<PageHeader title='Withdrawal History' />

			<View className='p-4 flex-1 gap-4'>
				{isPending ? (
					<View className='flex-1 items-center gap-1 justify-center'>
						<Spinner color={colors.primary[300]} />
						<Text className='text-sm text-primary-300'>
							Getting withdrawal history...
						</Text>
					</View>
				) : isError ? (
					<View className='mx-auto flex w-full max-w-96 flex-col items-center justify-center gap-2 p-4'>
						<Text variant='semibold'>Error fetching withdrawal history</Text>
						<Text className='text-sm text-neutral-400'>
							Please refresh the page to try again
						</Text>
					</View>
				) : (
					<>
						<View className='flex-row bg-white gap-3 p-2 rounded-lg'>
							<Tabs
								tabs={tabs}
								selectedTab={selectedTab}
								setSelectedTab={setSelectedTab}
							/>
						</View>

						<List
							data={withdrawals}
							keyExtractor={item => String(item.withdrawal_id)}
							contentContainerClassName='p-4 bg-white rounded-lg'
							renderItem={renderItem}
							ListEmptyComponent={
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
							}
						/>
					</>
				)}
			</View>
		</View>
	)
}

export default WithdrawalHistory