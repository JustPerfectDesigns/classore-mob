import { useDropReviewMutation } from '@/services/queries/review'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { ErrorMessage } from '@/ui/error-message'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import * as React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Pressable } from 'react-native'
import Animated, {
	FadeInUp,
	FadeOutDown,
	LinearTransition,
} from 'react-native-reanimated'
import { toast } from 'sonner-native'
import { z } from 'zod'

const reviews = [
	{
		id: 1,
		name: 'worse',
		emoji: '😔',
	},
	{
		id: 2,
		name: 'bad',
		emoji: '😒',
	},
	{
		id: 3,
		name: 'good',
		emoji: '😑',
	},
	{
		id: 4,
		name: 'great',
		emoji: '😇',
	},
	{
		id: 5,
		name: 'excellent',
		emoji: '🫡',
	},
]

const SNAP_POINT = ['60%']
const AnimatedText = Animated.createAnimatedComponent(Text)
const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

const schema = z.object({
	rating: z.number({
		required_error: 'Please select a rating',
	}),
	comment: z.string().min(1, { message: 'Please enter your review' }).trim(),
})

type FormData = z.infer<typeof schema>
type DropReviewSheetProps = {
	bundle_id: string
}

export const DropReviewSheet = React.forwardRef<
	BottomSheetModal,
	DropReviewSheetProps
>((props, ref) => {
	const { control, handleSubmit } = useForm<FormData>({
		shouldUnregister: true,
		resolver: zodResolver(schema),
		defaultValues: {
			rating: undefined,
			comment: '',
		},
	})

	const dropReview = useDropReviewMutation()
	const onSubmit = (data: any) => {
		dropReview.mutate(
			{
				rating: data.rating,
				comment: data.comment,
				id: props.bundle_id,
				purpose: 'EXAM_BUNDLE',
			},
			{
				onSuccess: () => {
					toast.success('Review submitted successfully!')
					// @ts-expect-error
					ref.current?.close()
				},
			}
		)
	}

	return (
		<BottomSheet snapPoints={SNAP_POINT} ref={ref}>
			<View className='gap-1.5'>
				<Text variant='bold' className='text-xl text-center capitalize'>
					Share your feedback
				</Text>
				<Text className='text-sm text-soft text-center'>
					Your opinion matters! Please take a moment to rate your experience and
					share any thoughts. Your feedback helps us improve and serve you
					better
				</Text>
			</View>

			<View className='gap-3 mt-2'>
				<Controller
					control={control}
					name='rating'
					render={({ field: { onChange, value }, fieldState: { error } }) => (
						<View>
							<View className='flex-row pt-6 pb-3 items-center justify-between gap-2'>
								{reviews.map(review => (
									<View key={review.id} className='gap-1'>
										{/* review button */}
										<AnimatedPressable
											layout={LinearTransition.duration(300)}
											onPress={() => onChange(review.id)}
											style={{
												backgroundImage:
													value === review.id
														? 'linear-gradient(180deg, rgba(111, 66, 193, 0.15) 0%, rgba(246, 127, 54, 0.15) 100%)'
														: '',
											}}
											className={`w-16 rounded-full border border-soft-200 items-center justify-center ${value === review.id ? 'bg-primary-200 border-primary-200 h-16' : 'bg-white h-14'}`}>
											<Text className='text-2xl'>{review.emoji}</Text>
										</AnimatedPressable>

										{/* background: linear-gradient(180deg, rgba(111, 66, 193, 0.15) 0%, rgba(246, 127, 54, 0.15) 100%); */}

										{value === review.id ? (
											<AnimatedText
												layout={LinearTransition}
												entering={FadeInUp}
												exiting={FadeOutDown}
												variant='medium'
												className='text-xs capitalize text-center'>
												{review.name}
											</AnimatedText>
										) : null}
									</View>
								))}
							</View>

							{error ? <ErrorMessage error={error.message} /> : null}
						</View>
					)}
				/>

				<Input
					control={control}
					name='comment'
					label='Write a review'
					placeholder='Type here'
					multiline
					numberOfLines={4}
					className='android:align-top min-h-28'
					sheetInput
				/>

				<View className='border-t mb-[45] border-t-soft-200 pt-4'>
					<Button
						disabled={dropReview.isPending}
						onPress={handleSubmit(onSubmit)}>
						{dropReview.isPending ? <Spinner /> : 'Submit review'}
					</Button>
				</View>
			</View>
		</BottomSheet>
	)
})