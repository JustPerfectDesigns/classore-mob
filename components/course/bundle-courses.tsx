import { formatNumber } from '@/lib/number'
import type { SingleBundleResp } from '@/services/queries/types'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Link, useLocalSearchParams } from 'expo-router'
import * as React from 'react'
import { Pressable } from 'react-native'
import Animated, { FadeInUp, FadeOutDown } from 'react-native-reanimated'

type CourseSubjectsProps = {
	subjects: SingleBundleResp['subjects']
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
const AnimatedLink = Animated.createAnimatedComponent(Link)
type LocalSearchParams = {
	bundle: string
	exam_id: string
}

export const BundleCourses = ({ subjects }: CourseSubjectsProps) => {
	const { bundle } = useLocalSearchParams<LocalSearchParams>()
	const initial_value = subjects.length ? subjects[0].id : ''
	const [value, setValue] = React.useState(initial_value)

	return (
		<View>
			<Text variant='medium' className='pb-2 border-b border-b-soft-200'>
				All Courses
			</Text>

			<View className='gap-4 py-5'>
				{subjects.length ? (
					subjects.map((subject, index) => {
						const last_child = index === subjects.length - 1

						return (
							<View
								key={subject.id}
								className={`gap-2 ${
									!last_child ? 'border-b border-b-soft-200 pb-4' : ''
								}`}>
								<AnimatedPressable
									onPress={() => setValue(subject.id)}
									className='flex-row items-center gap-2 justify-between'>
									<View className='flex-row items-center gap-2'>
										<IconImage
											source={require('@/assets/icons/folder.svg')}
											className='size-5'
										/>

										<Text variant='medium' className='text-sub capitalize'>
											{subject.name}
										</Text>
									</View>

									{value === subject.id ? (
										<AnimatedLink
											href={{
												pathname:
													'/dashboard/categories/[bundle]/[subject]/preview',
												params: {
													bundle,
													subject: subject.id,
													exam_bundle_id: subject.examination_bundle,
												},
											}}
											entering={FadeInUp}
											exiting={FadeOutDown.duration(200)}
											className='text-sm text-secondary-300 underline'>
											Preview
										</AnimatedLink>
									) : null}
								</AnimatedPressable>

								{value === subject.id ? (
									<Animated.View
										entering={FadeInUp}
										exiting={FadeOutDown.duration(200)}
										className='bg-weak p-4 gap-4 rounded-md flex-row items-center flex-wrap'>
										<View className='flex-row items-center gap-2'>
											<IconImage
												source={require('@/assets/icons/play-circle.svg')}
												className='size-5'
											/>
											<Text className='text-sm text-soft'>
												{formatNumber(subject.number_of_chapters)} Chapters
											</Text>
										</View>
										<View className='flex-row items-center gap-2'>
											<IconImage
												source={require('@/assets/icons/file-text.svg')}
												className='size-5'
											/>
											<Text className='text-sm text-soft'>
												{formatNumber(subject.number_of_materials)}{' '}
												Materials
											</Text>
										</View>
										<View className='flex-row items-center gap-2'>
											<IconImage
												source={require('@/assets/icons/file-text.svg')}
												className='size-5'
											/>
											<Text className='text-sm text-soft'>
												{formatNumber(subject.total_quizes)} Quizzes
											</Text>
										</View>
									</Animated.View>
								) : null}
							</View>
						)
					})
				) : (
					<Text className='text-sm text-center text-soft'>
						No courses found
					</Text>
				)}
			</View>
		</View>
	)
}