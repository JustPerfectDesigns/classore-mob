import { formatCurrency, formatNumber } from '@/lib/number'
import type { ExamBundle } from '@/services/queries/school'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { router } from 'expo-router'
import { Pressable } from 'react-native'
import Animated, { Easing, FadeIn } from 'react-native-reanimated'
import { twMerge } from 'tailwind-merge'

interface CourseProps {
	bundle: ExamBundle
	className?: string
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
export const Bundle = ({ className, bundle }: CourseProps) => {
	return (
		<AnimatedPressable
			entering={FadeIn.duration(1000).easing(Easing.inOut(Easing.quad))}
			className={twMerge('p-3.5 rounded-xl w-[335] gap-4 bg-white', className)}
			onPress={() =>
				router.navigate({
					pathname: '/dashboard/categories/[bundle]/[slug]',
					params: {
						slug: bundle.examinationbundle_id,
						bundle: bundle.examination_name,
					},
				})
			}>
			<Image
				source={
					bundle.examinationbundle_banner
						? { uri: bundle.examinationbundle_banner }
						: require('../assets/images/exams-001.jpg')
				}
				className='w-full h-52 rounded-lg'
				contentFit='cover'
			/>

			<View className='gap-4 pb-1'>
				<View className='flex-row items-center justify-between gap-1'>
					<Text
						variant='medium'
						numberOfLines={1}
						ellipsizeMode='tail'
						className='capitalize flex-1'>
						{bundle.examinationbundle_name} Exam Prep Bundle
					</Text>

					<Text variant='bold' className='text-sm'>
						{formatCurrency(bundle.examinationbundle_amount)}
					</Text>
				</View>

				<View className='border-t border-t-soft-200 pt-4 flex-row items-center justify-between'>
					<View className='flex-row items-center gap-3'>
						<View className='flex-row items-center gap-1'>
							<IconImage
								source={require('@/assets/icons/time.svg')}
								className='size-[16]'
							/>
							<Text className='text-sm text-soft'>
								{bundle.total_video_hours} hr
								{bundle.total_video_hours > 1 ? 's' : ''}
							</Text>
						</View>

						<View className='flex-row items-center gap-1'>
							<IconImage
								source={require('@/assets/icons/user-line.svg')}
								className='size-[16]'
							/>
							<Text className='text-sm text-soft'>
								{formatNumber(bundle.enrolled)} Enrolled
							</Text>
						</View>
					</View>

					<View className='flex-row items-center gap-1'>
						<IconImage
							source={require('@/assets/icons/star.svg')}
							className='size-[16]'
						/>
						<Text className='text-sm text-soft'>
							{bundle.examinationbundle_rating ?? 0} (
							{formatNumber(bundle.raters ?? 0)})
						</Text>
					</View>
				</View>
			</View>
		</AnimatedPressable>
	)
}