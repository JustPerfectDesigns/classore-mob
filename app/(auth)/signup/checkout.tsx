import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { formatCurrency } from '@/lib/number'
import {
	useCreateStudyTimelineMutation,
	useGetBundleSubjectsQuery,
	useGetExamBundlesQuery,
	useGetExamsQuery,
} from '@/services/queries/school'
import { useAuthStore } from '@/store/auth'
import { Button } from '@/ui/button'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { useLocalSearchParams, useRouter } from 'expo-router'
import * as React from 'react'
import { toast } from 'sonner-native'

type SearchParams = {
	grand_total: string
	base_amount: string
	extra_sub: string
}

const Checkout = () => {
	const router = useRouter()
	const store = useAuthStore(state => state)
	const { base_amount, extra_sub, grand_total } = useLocalSearchParams<SearchParams>()

	const { data: exams } = useGetExamsQuery()
	const { data: bundles } = useGetExamBundlesQuery({
		exam_id: store.exam_id,
	})
	const { data: subjects } = useGetBundleSubjectsQuery({
		bundle_id: store.bundle_id,
	})

	const chosen_exam_type = exams?.find(
		exam => exam.examination_id === store.exam_id
	)?.examination_name
	const chosen_prep_bundle = bundles?.find(
		bundle => bundle.examinationbundle_id === store.bundle_id
	)?.examinationbundle_name
	const chosen_subjects =
		subjects
			?.filter(subject => store.subjects.includes(subject.subject_id))
			?.map(subject => subject.subject_name)
			.join(', ') ?? ''

	const createStudyPlan = useCreateStudyTimelineMutation()
	const onSubmit = () => {
		createStudyPlan.mutate(
			{
				chosen_bundle: store.bundle_id,
				exam_type: store.exam_id,
				subjects: store.subjects,
			},
			{
				onSuccess: data => {
					// toast.success('Your study timeline has been created!', {
					// 	description: 'You will be redirected to the payment page',
					// })
					router.navigate({
						pathname: '/signup/pay',
						params: {
							payment_link:
								data.data.payment_link.authorization_url ??
								data.data.payment_link.link,
							exam_bundle: data.data.exam_bundle.name,
						},
					})
				},
				onError: error => {
					const errorMessage = Array.isArray(error.message)
						? error.message[0]
						: error.message
					const message = errorMessage ?? 'Something went wrong!'
					toast.error(message)
				},
			}
		)
	}

	return (
		<Container className='gap-8'>
			<View className='flex-row items-center justify-between gap-1'>
				<BackBtn />
				<Text className='text-sub text-sm'>STEP 4 of 4</Text>
			</View>

			<View className='gap-5'>
				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Checkout
				</Text>

				<View className='gap-5 pt-4'>
					<View>
						<Text className='text-sm text-soft'>Exam type:</Text>
						<Text className='font-medium capitalize'>{chosen_exam_type}</Text>
					</View>
					<View>
						<Text className='text-sm text-soft'>Prep bundle (allowed subjects):</Text>
						<Text className='font-medium capitalize'>
							{chosen_prep_bundle} Prep Bundle ({store.max_subject} subject)
						</Text>
					</View>
					<View>
						<Text className='text-sm text-soft'>Chosen Subjects:</Text>
						<Text className='font-medium capitalize'>{chosen_subjects}</Text>
					</View>
					<View>
						<Text className='text-sm text-soft'>Subtotal:</Text>
						<Text className='font-medium'>{formatCurrency(Number(base_amount))}</Text>
					</View>
					<View>
						<Text className='text-sm text-soft'>No of extra subjects added:</Text>
						<Text className='font-medium capitalize'>{extra_sub}</Text>
					</View>
					<View>
						<Text className='text-sm text-soft'>Grand total:</Text>
						<Text className='font-semibold'>{formatCurrency(Number(grand_total))}</Text>
					</View>
				</View>
			</View>

			<View className='mt-auto gap-2'>
				<Button disabled={createStudyPlan.isPending} onPress={onSubmit}>
					{createStudyPlan.isPending ? (
						<Spinner />
					) : (
						`Pay ${formatCurrency(store.amount ?? 0)}`
					)}
				</Button>

				<View className='flex-row items-center justify-center gap-2'>
					<IconImage
						source={require('@/assets/icons/lock-line.svg')}
						style={{ width: 20, height: 20 }}
					/>
					<Text className='text-sm text-sub text-center'>
						Payment secured by Paystack
					</Text>
				</View>
			</View>
		</Container>
	)
}

export default Checkout
