import { BackBtn } from '@/components/back-btn'
import { Container } from '@/components/container'
import { useVetStudyPack } from '@/services/queries/auth'
import { useGetBundleSubjectsQuery } from '@/services/queries/school'
import { useAuthStore, useSetAuthStore } from '@/store/auth'
import { colors } from '@/theme/colors'
import { Button } from '@/ui/button'
import { ErrorMessage } from '@/ui/error-message'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { useController, useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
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
type SearchParams = {
	exam_type: string
	chosen_bundle: string
	amount: string
	max_subject: string
}

const ChooseFocus = () => {
	const bundle_id = useAuthStore(state => state.bundle_id)
	const max_subject = useAuthStore(state => state.max_subject)
	const setAuthStore = useSetAuthStore()

	const router = useRouter()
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

	const { data: subjects, isPending } = useGetBundleSubjectsQuery({
		bundle_id,
	})

	const onCheck = (subject: string) => {
		onChange(
			value.includes(subject)
				? value.filter((s: string) => s !== subject)
				: [...value, subject]
		)
	}

	const vetStudyPack = useVetStudyPack()
	const onSubmit = (data: FormValues) => {
		setAuthStore({
			subjects: data.subjects,
		})
		const payload = [
			{
				chosen_bundle: bundle_id,
				subject_length: data.subjects.length,
			},
		]
		vetStudyPack.mutate(
			{
				vettings: payload,
			},
			{
				onSuccess: data => {
					router.navigate({
						pathname: '/signup/checkout',
						params: {
							grand_total: String(data.data.summary.grand_total),
							base_amount: String(data.data.summary.base_amount),
							extra_sub: String(data.data.summary.number_of_extra_subjects_added),
						},
					})
				},
			}
		)
	}

	return (
		<Container className='gap-8'>
			<View className='flex-row items-center justify-between gap-1'>
				<BackBtn />
				<Text className='text-sub text-sm'>STEP 3 of 4</Text>
			</View>

			<View className='gap-5'>
				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Pick your focus and start learning with Classore!
				</Text>

				{/* radio button */}
				<View className='gap-4'>
					{isPending ? (
						<Spinner color={colors.primary[300]} />
					) : subjects?.length ? (
						<>
							<View className='flex-row items-center justify-between gap-1'>
								<Text className='text-sm text-soft'>Select Courses</Text>
								<Text className='text-sm text-soft'>
									{value.length}/{max_subject}
								</Text>
							</View>

							<View className='gap-4'>
								<View className='flex-row flex-wrap gap-2.5'>
									{subjects?.map(subject => {
										const checked = value.includes(subject.subject_id)
										const disabled = value.length === Number(max_subject)

										// when disable is true, reduce the opacity of only the unchecked subjects
										return (
											<Pressable
												key={subject.subject_id}
												accessibilityRole='checkbox'
												disabled={
													(disabled && !checked) || vetStudyPack.isPending
												}
												aria-checked={value.includes(subject.subject_id)}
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
					disabled={isPending || !subjects?.length || vetStudyPack.isPending}
					onPress={handleSubmit(onSubmit)}>
					{vetStudyPack.isPending ? <Spinner /> : 'Continue'}
				</Button>

				{/* <View className='flex-row items-center justify-center gap-2'>
					<IconImage
						source={require('@/assets/icons/lock-line.svg')}
						style={{ width: 20, height: 20 }}
					/>
					<Text className='text-sm text-sub text-center'>
						Payment secured by Paystack
					</Text>
				</View> */}
			</View>
		</Container>
	)
}

export default ChooseFocus
