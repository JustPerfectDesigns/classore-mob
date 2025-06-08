import { formatCurrency } from '@/lib/number'
import type { UserProps } from '@/services/queries/auth'
import { useRenewPlanMutation } from '@/services/queries/school'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import {
	type BottomSheetModal,
	useBottomSheetModal,
} from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import * as React from 'react'

const SNAP_POINT = ['65%']
type LiveSessionSheetProps = {
	ref?: React.Ref<BottomSheetModal> | undefined
	bundle: UserProps['user_details']['time_line'][number] | undefined
}

export const RenewPlanSheet = ({ ref, bundle }: LiveSessionSheetProps) => {
	const { mutate, isPending } = useRenewPlanMutation()
	const { dismiss } = useBottomSheetModal()

	if (!bundle) return

	const onRenewPlan = () => {
		mutate(bundle?.id, {
			onSuccess: data => {
				dismiss()
				router.navigate({
					pathname: '/dashboard/categories/[bundle]/payment',
					params: {
						bundle: bundle.id,
						payment_link: data.data.authorization_url,
						exam_bundle: bundle.exam_bundle_details.name,
					},
				})
			},
		})
	}

	return (
		<BottomSheet
			snapPoints={SNAP_POINT}
			ref={ref}
			stackBehavior='replace'
			className='gap-6'>
			<View className='gap-2 w-5/6'>
				<Text variant='bold' className='text-xl text-surface'>
					Renew Plan
				</Text>
				<Text className='text-soft text-sm'>
					Your subscription for this bundle has ended. To continue enjoying
					access, please renew your subscription.
				</Text>
			</View>

			<View>
				<Text className='text-xs uppercase tracking-widest text-soft'>
					Exam type
				</Text>
				<Text className='capitalize'>{bundle.exam.name} Exam</Text>
			</View>
			<View>
				<Text className='text-xs uppercase tracking-widest text-soft'>
					Bundle
				</Text>
				<Text className='capitalize'>
					{bundle.exam_bundle_details.name} Prep Bundle
				</Text>
			</View>
			<View>
				<Text className='text-xs uppercase tracking-widest text-soft'>
					Number of subject(s)
				</Text>
				<Text>{bundle.subjects.length}</Text>
			</View>
			<View>
				<Text className='text-xs uppercase tracking-widest text-soft'>
					Renewal Amount
				</Text>
				<Text>{formatCurrency(Number(bundle.renewal_amount))}</Text>
			</View>

			<View className='border-t mt-3 gap-1 border-t-soft-200 pt-4'>
				<Button disabled={isPending} onPress={onRenewPlan}>
					{isPending ? (
						<Spinner />
					) : (
						`Renew for ${formatCurrency(Number(bundle.renewal_amount ?? 0))}`
					)}
				</Button>

				<View className='flex-row items-center justify-center gap-2'>
					<Image
						source={require('@/assets/icons/lock-line.svg')}
						style={{ width: 20, height: 20 }}
					/>
					<Text className='text-sm text-sub text-center'>
						Payment secured by Paystack
					</Text>
				</View>
			</View>
		</BottomSheet>
	)
}
