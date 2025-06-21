import { GraduateCapIcon } from '@/assets/icons/graduate-cap'
import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { WithdrawalSheet } from '@/components/sheets/widthdrawal-sheet'
import { formatCurrency } from '@/lib/number'
import { useGetProfileQuery } from '@/services/queries/profile'
import {
	type PointsResp,
	useGetAccountDetailsQuery,
	useGetReferralPointsQuery,
	useRedeemPointsMutation,
} from '@/services/queries/referral'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { List } from '@/ui/list'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { toast } from 'sonner-native'

const cards = [
	{
		title: 'Redeem Points',
		icon: require('@/assets/icons/coins.svg'),
		slug: 'redeem',
	},
	{
		title: 'Withdraw Points',
		icon: require('@/assets/icons/wallet.svg'),
		slug: 'withdraw',
	},
]

type WithdrawalType = 'redeem' | 'withdraw'

const AnimatedView = Animated.createAnimatedComponent(View)

const Withdrawal = () => {
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const { data: points } = useGetReferralPointsQuery()
	const { data: profile } = useGetProfileQuery()

	const [selectedCard, setSelectedCard] = React.useState<WithdrawalType>('redeem')

	const renderContent = React.useCallback(() => {
		if (selectedCard === 'withdraw') {
			return <WithdrawalTab amount={points?.data.total_available_points ?? 0} />
		}
		return (
			<RedeemPointTab
				points={points?.data.data ?? []}
				available_points={points?.data.total_available_points ?? 0}
				setSelectedCard={setSelectedCard}
			/>
		)
	}, [selectedCard, points])

	return (
		<>
			<View className='flex-1 bg-weak'>
				<SystemBars style='dark' />
				<PageHeader title='Withdrawal' />

				<View className='flex-row w-92vw mx-auto mt-8 gap-3 flex-wrap'>
					{cards.map(card => (
						<Pressable
							key={card.slug}
							className={`p-4 flex-grow active:opacity-50 rounded-lg border flex-row gap-3 ${
								selectedCard === card.slug
									? 'border-primary-300 bg-primary-50'
									: 'border-soft-200 bg-white'
							}`}
							onPress={() => setSelectedCard(card.slug as WithdrawalType)}>
							<View className='rounded-full size-7 border border-soft-200 items-center justify-center'>
								<IconImage
									source={card.icon}
									className='size-4'
									tintColor='#20232D'
								/>
							</View>

							<View className='gap-2'>
								<Text variant='bold'>
									{card.slug === 'redeem'
										? points?.data.total_available_points ?? 0
										: formatCurrency(profile?.wallet.current_balance ?? 0)}
								</Text>
								<Text className='text-xs text-soft'>{card.title}</Text>
							</View>
						</Pressable>
					))}
				</View>

				{renderContent()}
			</View>

			<WithdrawalSheet ref={sheetRef} />
		</>
	)
}

const percent = [25, 50, 75, 100]
type WithdrawalTabProps = {
	amount: number
}
const WithdrawalTab = ({ amount }: WithdrawalTabProps) => {
	const { data: accountDetails } = useGetAccountDetailsQuery()
	const [selectedPercent, setSelectedPercent] = React.useState<number | null>(null)
	const { control, handleSubmit } = useForm({
		defaultValues: {
			amount: 0,
		},
	})

	const onWithdraw = (data: { amount: number }) => {
		if (accountDetails?.length === 0) {
			toast.info('Please add your bank details', {
				description: 'Please add your bank details to redeem points',
			})
			router.navigate('/dashboard/more/bank-details')
			return
		}
		console.log(data)
	}

	return (
		<AnimatedView entering={FadeIn} exiting={FadeOut} className='flex-1'>
			<View className='p-4 pb-5 w-92vw mx-auto mt-10 rounded-xl gap-4 bg-white'>
				<Input
					label='Amount'
					placeholder='Enter amount'
					control={control}
					name='amount'
					leftLabel={
						<Text variant='medium' className='text-sm text-soft'>
							Point Bal: {formatCurrency(amount)}
						</Text>
					}
				/>

				<View className='flex-row items-center gap-2'>
					{percent.map(p => (
						<Pressable
							key={p}
							className={`p-2 flex-1 active:opacity-50 justify-center items-center rounded-md ${
								selectedPercent === p ? 'bg-primary-100' : 'bg-weak'
							}`}
							onPress={() => setSelectedPercent(p)}>
							<Text
								variant='medium'
								className={`text-xs ${
									selectedPercent === p ? 'text-primary-500' : 'text-soft'
								}`}>
								{p}%
							</Text>
						</Pressable>
					))}
				</View>
			</View>

			<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
				<Button
					disabled={amount === 0}
					onPress={handleSubmit(onWithdraw)}
					className='flex-1'>
					Withdraw Points
				</Button>
			</View>
		</AnimatedView>
	)
}

type RedeemPointTabProps = {
	points: PointsResp['data']
	available_points: number
	setSelectedCard: React.Dispatch<React.SetStateAction<WithdrawalType>>
}
const RedeemPointTab = ({ points, available_points, setSelectedCard }: RedeemPointTabProps) => {
	const redeemPointsMutation = useRedeemPointsMutation()

	const onRedeemPoints = () => {
		if (available_points === 0) {
			toast.info('No points to redeem')
			return
		}
		redeemPointsMutation.mutate(undefined, {
			onSuccess: data => {
				toast.success(data.message ?? 'Points redeemed successfully', {
					description: 'Points will be redeemed to your wallet, continue to withdraw',
				})
				setSelectedCard('withdraw')
			},
		})
	}
	return (
		<AnimatedView entering={FadeIn} exiting={FadeOut} className='flex-1'>
			<List
				data={points}
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='gap-3 px-6 py-4'
				renderItem={() => <View />}
				ListEmptyComponent={
					<EmptyScreen
						title='No Classore Points'
						subtitle='No point to redeem or withdraw'
						illustration={<GraduateCapIcon color='#868C98' />}
						className='mt-4'
					/>
				}
			/>

			<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
				<Button
					disabled={available_points === 0}
					onPress={onRedeemPoints}
					className='flex-1'>
					Redeem Points
				</Button>
			</View>
		</AnimatedView>
	)
}

export default Withdrawal
