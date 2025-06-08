import { formatCurrency } from '@/lib/number'
import type { WithdrawalResp } from '@/services/queries/referral'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { format } from 'date-fns'

type WithdrawalHistoryCardProps = {
	item: WithdrawalResp['data'][number]
	index: number
	totalWithdrawals: number
}

const statusColor = {
	SUCCESS: 'bg-[rgba(0,140,0,0.1)] text-[#008C00]',
	FAILED: 'bg-[rgba(255,0,0,0.1)] text-red-500',
	PENDING: 'bg-[rgba(255,165,0,0.1)] text-[#FFA500]',
}

export const WithdrawalHistoryCard = ({
	item,
	index,
	totalWithdrawals,
}: WithdrawalHistoryCardProps) => {
	return (
		<View
			className={`flex-row items-center gap-3 ${
				index === totalWithdrawals - 1 ? 'pb-0' : 'pb-4'
			}`}>
			<View>
				<IconImage source={require('@/assets/icons/download.svg')} />
			</View>

			<View>
				<Text variant='medium' className='text-sm text-sub'>
					Withdrawal
				</Text>
				<Text className='text-xs text-soft'>
					{format(item.withdrawal_createdOn, "MMM dd'th', h:mma")}
				</Text>
			</View>

			<View className='ml-auto gap-1'>
				<Text variant='semibold' className='text-sm text-right'>
					{formatCurrency(item.withdrawal_amount)}
				</Text>
				<Text
					className={`text-xs py-1 px-2 self-end ${
						statusColor[item.withdrawal_status as keyof typeof statusColor]
					} text-center rounded`}>
					{item.withdrawal_status}
				</Text>
			</View>
		</View>
	)
}
