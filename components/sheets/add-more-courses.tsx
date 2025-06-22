import { formatCurrency } from '@/lib/number'
import { useGetProfileQuery } from '@/services/queries/profile'
import {
	useGetSingleExamBundleQuery,
	useUpdateStudyTimelineMutation,
} from '@/services/queries/school'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { ErrorMessage } from '@/ui/error-message'
import { IconImage } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { router, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Pressable } from 'react-native'
import { toast } from 'sonner-native'
import { z } from 'zod'

const SNAP_POINT = ['80%']

const schema = z.object({
	subjects: z
		.array(
			z.string({
				required_error: 'Please select at least one subject',
			})
		)
		.nonempty({ message: 'Please select at least one subject' }),
	exam_type: z.string().min(1, 'Please select an exam'),
	chosen_bundle: z.string().min(1, 'Please select a bundle'),
})

type FormData = z.infer<typeof schema>

export const AddMoreCoursesSheet = React.forwardRef<BottomSheetModal, unknown>((props, ref) => {
	const { slug } = useLocalSearchParams<{ slug: string }>()
	const { data: profile } = useGetProfileQuery()
	const { data: bundle } = useGetSingleExamBundleQuery({
		exam_id: slug,
	})

	const { control, handleSubmit, setError } = useForm<FormData>({
		shouldUnregister: true,
		resolver: zodResolver(schema),
		defaultValues: {
			subjects: [],
			exam_type: bundle?.examination.name ?? '',
			chosen_bundle: bundle?.name ?? '',
		},
	})

	const selectedSubjects = useWatch({
		control,
		name: 'subjects',
	})

	const subjects = React.useMemo(() => {
		if (!bundle || !profile) return []
		const timeline = profile?.time_line.find(timeline => timeline.chosen_bundle === bundle?.id)
		if (!timeline) return []
		return bundle?.subjects
			.filter(subject => !timeline.subjects.some(course => course.id === subject.id))
			.map(subject => ({
				label: subject.name,
				value: subject.id,
			}))
	}, [bundle, profile])

	const numberOfPrevEnrolled = React.useMemo(() => {
		if (!bundle || !profile) return 0
		const timeline = profile?.time_line.find(timeline => timeline.chosen_bundle === bundle?.id)
		if (!timeline) return 0
		return timeline.subjects.length
	}, [bundle, profile])

	const updateStudyTimeline = useUpdateStudyTimelineMutation()
	const onSubmit = (values: FormData) => {
		const timelineId = profile?.time_line.find(
			timeline => timeline.chosen_bundle === bundle?.id
		)?.id
		if (!timelineId) return

		updateStudyTimeline.mutate(
			{
				study_timeline_id: timelineId,
				subjects: values.subjects,
			},
			{
				onSuccess: data => {
					// @ts-expect-error
					ref.current?.dismiss()
					router.navigate({
						pathname: '/dashboard/categories/[bundle]/payment',
						params: {
							payment_link:
								data.data.payment_link.authorization_url ??
								data.data.payment_link.link,
							exam_bundle: bundle?.name,
							bundle: bundle?.id ?? '',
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

				<Controller
					control={control}
					name='subjects'
					render={({ field: { value, onChange }, fieldState: { error } }) => (
						<View className='gap-3 pt-2'>
							<View className='flex-row items-center justify-between gap-1'>
								<Text className='text-sm text-soft'>Select Subjects </Text>
								<Text className='text-sm text-soft'>
									{/* @ts-ignore */}
									{value?.length}/{bundle?.max_subjects - numberOfPrevEnrolled}
								</Text>
							</View>

							<View className='gap-4'>
								<View className='flex-row flex-wrap gap-2.5'>
									{subjects?.map(subject => {
										const checked = value.includes(subject.value)
										const disabled =
											value?.length === Number(bundle?.max_subjects ?? 0)

										// when disable is true, reduce the opacity of only the unchecked subjects
										return (
											<Pressable
												key={subject.value}
												accessibilityRole='checkbox'
												disabled={
													(disabled && !checked) ||
													updateStudyTimeline.isPending
												}
												aria-checked={value.includes(subject.value)}
												className={`py-2.5 px-5 border rounded-lg
																	${
																		disabled && !checked
																			? 'opacity-20'
																			: checked
																			? 'bg-primary-50 border-primary-300'
																			: 'bg-white border-soft-200'
																	}`}
												onPress={() => {
													if (
														value.length ===
														Number(bundle?.enrolled ?? 0)
													) {
														toast.error(
															'You have selected the maximum number of subjects'
														)
														return
													}
													onChange(
														value.includes(subject.value)
															? value.filter(
																	(s: string) =>
																		s !== subject.value
															  )
															: [...value, subject.value]
													)
												}}>
												<Text
													className={`text-sm capitalize ${
														checked
															? 'text-primary-300'
															: 'text-surface'
													}`}>
													{subject.label}
												</Text>
											</Pressable>
										)
									})}
								</View>

								{error ? <ErrorMessage error={error.message} /> : null}
							</View>
						</View>
					)}
				/>

				<View className='border-t mt-2 mb-[45] gap-1 border-t-soft-200 pt-6'>
					<Button
						disabled={updateStudyTimeline.isPending || selectedSubjects?.length === 0}
						onPress={handleSubmit(onSubmit)}>
						{updateStudyTimeline.isPending ? (
							<Spinner />
						) : (
							`Pay ${formatCurrency(
								(bundle?.amount_per_subject ?? 0) * selectedSubjects?.length
							)}`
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
			</View>
		</BottomSheet>
	)
})
