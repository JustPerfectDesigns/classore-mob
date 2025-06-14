import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { formatCurrency } from '@/lib/number'
import {
	useCreateStudyTimelineMutation,
	useGetBundleSubjectsQuery,
	useGetSingleExamBundleQuery,
} from '@/services/queries/school'
import { Button } from '@/ui/button'
import { ErrorMessage } from '@/ui/error-message'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocalSearchParams, useRouter } from 'expo-router'
import * as React from 'react'
import { useController, useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { z } from 'zod'

const schema = z.object({
	subjects: z
		.array(
			z.string({
				required_error: 'Please select at least one subject',
			})
		)
		.nonempty({ message: 'Please select at least one subject' }),
})

type FormValues = z.infer<typeof schema>
const PickFocus = () => {
	const router = useRouter()
	const { id, exam_id } = useLocalSearchParams<{
		id: string
		exam_id: string
	}>()

	const { control, handleSubmit } = useForm<FormValues>({
		defaultValues: {
			subjects: [],
		},
		resolver: zodResolver(schema),
	})

	const {
		fieldState: { error },
		field: { value, onChange },
	} = useController({
		name: 'subjects',
		control,
	})

	const { data: bundle } = useGetSingleExamBundleQuery({
		exam_id: id,
	})
	const { data: subjects, isPending } = useGetBundleSubjectsQuery({
		bundle_id: id,
	})

	const onCheck = (subject: string) => {
		onChange(
			value.includes(subject)
				? value.filter((s: string) => s !== subject)
				: [...value, subject]
		)
	}

	const createStudyPlan = useCreateStudyTimelineMutation()
	const onSubmit = (values: FormValues) => {
		createStudyPlan.mutate(
			{
				chosen_bundle: id,
				exam_type: exam_id,
				subjects: values.subjects,
			},
			{
				onSuccess: data => {
					router.navigate({
						pathname: '/dashboard/categories/[bundle]/payment',
						params: {
							payment_link:
								data.data.payment_link.authorization_url ??
								data.data.payment_link.link,
							exam_bundle: data.data.exam_bundle.name,
							bundle: id,
						},
					})
				},
			}
		)
	}

	return (
		<>
			<SystemBars style='dark' />
			<Container className='gap-8'>
				<BackBtn />

				<View className='gap-5'>
					<Text variant='bold' className='text-2xl w-5/6 text-surface'>
						Pick your focus and start learning with Classore!
					</Text>

					{/* radio button */}
					<View className='gap-4'>
						{isPending ? (
							<Spinner />
						) : subjects?.length ? (
							<>
								<View className='flex-row items-center justify-between gap-1'>
									<Text className='text-sm text-soft'>Select Courses</Text>
									<Text className='text-sm text-soft'>
										{value.length}/{bundle?.max_subjects}
									</Text>
								</View>

								<View className='gap-4'>
									<View className='flex-row flex-wrap gap-2.5'>
										{subjects?.map(subject => {
											const checked = value.includes(subject.subject_id)
											const disabled =
												value.length === Number(bundle?.max_subjects ?? 0)

											// when disable is true, reduce the opacity of only the unchecked subjects
											return (
												<Pressable
													key={subject.subject_id}
													accessibilityRole='checkbox'
													disabled={
														(disabled && !checked) ||
														createStudyPlan.isPending
													}
													aria-checked={value.includes(
														subject.subject_id
													)}
													className={`py-2.5 px-5 border rounded-lg
													${
														disabled && !checked
															? 'opacity-20'
															: checked
															? 'bg-primary-50 border-primary-300'
															: 'bg-white border-soft-200'
													}`}
													onPress={() => onCheck(subject.subject_id)}>
													<Text
														className={`text-sm capitalize ${
															checked
																? 'text-primary-300'
																: 'text-surface'
														}`}>
														{subject.subject_name}
													</Text>
												</Pressable>
											)
										})}
									</View>

									{error ? <ErrorMessage error={error.message} /> : null}
								</View>
							</>
						) : (
							<Text className='text-sm self-center text-center p-2 text-soft'>
								No subjects for this bundle yet. Please try again later
							</Text>
						)}
					</View>
				</View>

				<View className='mt-auto gap-2'>
					<Button
						disabled={createStudyPlan.isPending || isPending}
						onPress={handleSubmit(onSubmit)}>
						{createStudyPlan.isPending ? (
							<Spinner />
						) : (
							`Pay ${formatCurrency(bundle?.amount ?? 0)}`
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
		</>
	)
}

export default PickFocus
