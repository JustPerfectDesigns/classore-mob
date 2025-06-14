import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { IS_IOS } from '@/constants/platform'
import { useGetExamsQuery } from '@/services/queries/school'
import { useSetAuthStore } from '@/store/auth'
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
	exam_type: z
		.string({
			required_error: 'Please select an option',
		})
		.min(1, { message: 'Please select an option' }),
})

type FormValues = z.infer<typeof schema>

const subtitle = {
	'national exams': 'WAEC, NECO, JUPEB , JSCE',
	'international exams': 'IELTS, TOEFL, GMAT, GRE',
	'terminal examination (sss 1-3)': 'SSS1, SSS2. SSS3',
}

const StudyingFor = () => {
	const setAuthStore = useSetAuthStore()

	const router = useRouter()

	const { control, handleSubmit } = useForm<FormValues>({
		defaultValues: {
			exam_type: '',
		},
		resolver: zodResolver(schema),
	})

	const { data: exams, isPending } = useGetExamsQuery()
	const onSubmit = (data: FormValues) => {
		setAuthStore({
			exam_id: data.exam_type,
		})
		router.navigate('/signup/exam-type')
	}

	return (
		<Container className='gap-8'>
			<View className='flex-row items-center justify-between gap-1'>
				<BackBtn />
				<Text className='text-sub text-sm'>STEP 1 of 4</Text>
			</View>

			<View className='gap-5'>
				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Hi Classore, I’m here to study smarter and reach my goals faster for
				</Text>

				{/* radio button */}
				<View className='gap-3'>
					{isPending ? (
						<Spinner />
					) : (
						<Controller
							name='exam_type'
							control={control}
							render={({ field: { onChange, value }, fieldState: { error } }) => (
								<>
									{exams?.map(exam => {
										const checked = value === exam.examination_id

										return (
											<Pressable
												key={exam.examination_id}
												onPress={() => onChange(exam.examination_id)}
												accessibilityRole='radio'
												className={`flex-row gap-1 items-center justify-between border rounded-lg py-4 px-5 ${
													value === exam.examination_id
														? 'bg-primary-50 border-primary-300'
														: error
														? 'bg-error/5 border-error'
														: 'border-soft-200 bg-white'
												}`}
												style={{
													// hopefully react native fix the issue on android input regarding box shadow
													...(IS_IOS && {
														boxShadow: checked
															? '0px 0px 0px 2px rgba(32,35,45,0), 0px 0px 0px 2px rgba(111,66,193,0.1), 0px 0px 0px 2px rgba(111,66,193,0.1)'
															: '',
													}),
												}}>
												<View>
													<Text className='text-surface capitalize'>
														{exam.examination_name}
													</Text>
													<Text className='text-sm text-soft'>
														{/* @ts-expect-error */}
														{subtitle[exam.examination_name]}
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

export default StudyingFor
