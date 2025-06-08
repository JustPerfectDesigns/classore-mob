import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { IS_IOS } from '@/constants/platform'
import { formatCurrency } from '@/lib/number'
import { useGetExamBundlesQuery } from '@/services/queries/school'
import { useAuthStore, useSetAuthStore } from '@/store/auth'
import { Button } from '@/ui/button'
import { ErrorMessage } from '@/ui/error-message'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import { z } from 'zod'

const schema = z.object({
	chosen_bundle: z
		.string({
			required_error: 'Please select an option',
		})
		.min(1, { message: 'Please select an option' }),
})

type FormValues = z.infer<typeof schema>

const ExamType = () => {
	const exam_type = useAuthStore(state => state.exam_id)
	const setAuthStore = useSetAuthStore()

	const router = useRouter()
	const { control, handleSubmit } = useForm<FormValues>({
		defaultValues: {
			chosen_bundle: '',
		},
		resolver: zodResolver(schema),
	})

	const { data: exam_bundles, isPending } = useGetExamBundlesQuery({
		exam_id: exam_type,
	})
	const onSubmit = (data: any) => {
		const selected_bundle = exam_bundles?.find(
			bundle => bundle.examinationbundle_id === data.chosen_bundle
		)

		const amount = String(selected_bundle?.examinationbundle_amount)
		const max_subject = String(selected_bundle?.examinationbundle_max_subjects)

		setAuthStore({
			bundle_id: data.chosen_bundle,
			amount: Number(amount),
			max_subject: Number(max_subject),
		})

		router.navigate('/signup/choose-focus')
	}

	return (
		<Container className='gap-8'>
			<View className='flex-row items-center justify-between gap-1'>
				<BackBtn />
				<Text className='text-sub text-sm'>STEP 2 of 4</Text>
			</View>

			<View className='gap-5'>
				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Which of the exams you’re preparing for
				</Text>

				{/* radio button */}
				<View className='gap-3'>
					{isPending ? (
						<Spinner />
					) : (
						<Controller
							name='chosen_bundle'
							control={control}
							render={({ field: { onChange, value }, fieldState: { error } }) => (
								<>
									{exam_bundles?.map(bundle => {
										const checked = value === bundle.examinationbundle_id

										return (
											<Pressable
												key={bundle.examinationbundle_id}
												onPress={() =>
													onChange(bundle.examinationbundle_id)
												}
												accessibilityRole='checkbox'
												className={`flex-row gap-1 items-center justify-between border rounded-lg py-4 px-5 ${
													value === bundle.examinationbundle_id
														? 'bg-primary-50 border-primary-300'
														: error
														? 'bg-error/5 border-error'
														: 'border-soft-200 bg-white'
												}`}
												style={{
													...(IS_IOS && {
														boxShadow: checked
															? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
															: '',
													}),
												}}>
												<View>
													<View className='flex-row items-center gap-1'>
														<Text className='text-surface capitalize'>
															{bundle.examinationbundle_name} Exam
															Prep Bundle
														</Text>
														<Text className='text-surface'>
															(
															{formatCurrency(
																bundle.examinationbundle_amount
															)}
															)
														</Text>
													</View>
													<Text className='text-sm text-soft'>
														For any{' '}
														{bundle.examinationbundle_max_subjects}{' '}
														subject combination
													</Text>
												</View>

												{checked ? (
													<IconImage
														source={require('@/assets/icons/tick-circle.svg')}
														className='size-5'
													/>
												) : (
													<IconImage
														source={require('@/assets/icons/tick-circle-uncheck.svg')}
														className='size-5'
													/>
												)}
											</Pressable>
										)
									})}

									{error ? <ErrorMessage error={error.message} /> : null}
								</>
							)}
						/>
					)}
				</View>
			</View>

			<View className='mt-auto'>
				<Button disabled={isPending} onPress={handleSubmit(onSubmit)}>
					Next
				</Button>
			</View>
		</Container>
	)
}

export default ExamType
