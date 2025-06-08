import { formatCurrency } from '@/lib/number'
import { capitalize } from '@/lib/string'
import {
	useCreateStudyTimelineMutation,
	useGetBundleSubjectsQuery,
	useGetSingleExamBundleQuery,
} from '@/services/queries/school'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Select } from '@/ui/select'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner-native'
import { z } from 'zod'

const SNAP_POINT = ['60%']

const schema = z.object({
	subjects: z.string().min(1, 'Please select a subject'),
	exam_type: z.string().min(1, 'Please select an exam'),
	chosen_bundle: z.string().min(1, 'Please select a bundle'),
})

type FormData = z.infer<typeof schema>
const EMPTY_ARRAY: never[] = []

export const AddMoreCoursesSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
		const { slug } = useLocalSearchParams<{ slug: string }>()
		const { data: bundle } = useGetSingleExamBundleQuery({
			exam_id: slug,
		})

		const { control, handleSubmit } = useForm<FormData>({
			shouldUnregister: true,
			resolver: zodResolver(schema),
			defaultValues: {
				subjects: '',
				exam_type: bundle?.examination.name ?? '',
				chosen_bundle: bundle?.name ?? '',
			},
		})

		const { data } = useGetBundleSubjectsQuery({
			bundle_id: bundle?.id ?? '',
		})
		const subjects =
			data?.map(subject => ({
				label: capitalize(subject.subject_name),
				value: capitalize(subject.subject_name),
			})) ?? EMPTY_ARRAY

		const createStudyPlan = useCreateStudyTimelineMutation()
		const onSubmit = (values: FormData) => {
			const subject = data?.find(
				subject => subject.subject_name === values.subjects
			)
			createStudyPlan.mutate(
				{
					chosen_bundle: bundle?.id ?? '',
					exam_type: bundle?.examination.id ?? '',
					subjects: [subject?.subject_id ?? ''],
				},
				{
					onSuccess: data => {
						toast.success('Subject added successfully!', {
							description:
								'You will be redirected to the payment page to complete adding subject',
						})
						router.navigate({
							pathname: '/dashboard/categories/[bundle]/payment',
							params: {
								payment_link: data.data.payment_link.authorization_url,
								exam_bundle: data.data.exam_bundle.name,
								bundle: '',
							},
						})
					},
				}
			)
		}

		return (
			<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-4'>
				<Text variant='bold' className='text-2xl capitalize'>
					Add New Subject
				</Text>

				<View className='gap-4 mt-2'>
					<Input
						control={control}
						name='exam_type'
						label='Exam Type'
						disabled={true}
						sheetInput
						className='capitalize'
					/>
					<Input
						control={control}
						name='chosen_bundle'
						label='Exam Bundle'
						disabled={true}
						sheetInput
						className='capitalize'
					/>
					<Select
						control={control}
						options={subjects}
						label='Select subject'
						name='subjects'
					/>

					<View className='border-t mb-[45] gap-1 border-t-soft-200 pt-4'>
						<Button
							disabled={createStudyPlan.isPending}
							onPress={handleSubmit(onSubmit)}>
							{createStudyPlan.isPending ? (
								<Spinner />
							) : (
								`Pay ${formatCurrency(bundle?.amount_per_subject ?? 0)}`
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
				</View>
			</BottomSheet>
		)
	}
)
