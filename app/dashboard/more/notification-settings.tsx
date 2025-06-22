import { PageHeader } from '@/components/page-header'
import { AnimatedSwitch } from '@/ui/animated-switch'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Switch } from '@/ui/switch'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Pressable, ScrollView } from 'react-native'

const timeline = ['daily', 'weekly', 'monthly']
const NotificationSettings = () => {
	const [value, setValue] = React.useState('')
	const { control, handleSubmit } = useForm()

	const [selected, setSelected] = React.useState(false)

	return (
		<View className='flex-1 bg-weak'>
			<ScrollView
				showsVerticalScrollIndicator={false}
				contentContainerClassName='pb-safe-offset-16'>
				<PageHeader title='Notification Settings' />
				<View className='gap-3 p-6'>
					<View className='p-4 rounded-xl bg-white'>
						<View className='flex-row items-center justify-between gap-3'>
							<Text variant='medium' className='text-sm'>
								Course and Lesson Updates
							</Text>

							<Switch control={control} name='course_and_lesson_updates' />
						</View>

						<Text className='text-soft w-5/6 text-sm'>
							Receive notifications for new lessons, assignments, and quiz
							availability in enrolled courses.
						</Text>
					</View>

					{/* PUSH NOTIFICATIONS */}
					<View className='px-3.5 py-4 rounded-xl bg-white'>
						<View className='flex-row items-center justify-between gap-3'>
							<Text variant='medium' className='text-sm'>
								Push Notifications
							</Text>

							<AnimatedSwitch
								value={selected}
								onValueChange={setSelected}
								size='small'
								activeColor='#FF6B6B'
							/>
						</View>

						<Text className='text-soft w-5/6 text-sm'>
							Enable or disable notifications for quizzes, ongoing preps and
							announcements.
						</Text>

						<Controller
							name='timeline'
							control={control}
							render={({ field: { onChange, value } }) => (
								<View className='flex-row items-center gap-5 pt-4'>
									{timeline.map(item => (
										<Pressable
											onPress={() => onChange(item)}
											key={item}
											className='flex-row items-center gap-2'>
											<View
												className={`size-5 rounded-full border-[1.5px] items-center justify-center ${
													value === item
														? 'border-primary-300'
														: 'border-soft'
												}`}>
												<View
													className={`size-2.5 rounded-full ${
														value === item
															? 'bg-primary-300'
															: 'bg-transparent'
													}`}
												/>
											</View>
											<Text
												variant='medium'
												className='text-sm text-soft capitalize'>
												{item}
											</Text>
										</Pressable>
									))}
								</View>
							)}
						/>
					</View>

					{/*COMMUNITY FORUM */}
					<View className='p-4 rounded-xl bg-white'>
						<View className='flex-row items-center justify-between gap-3'>
							<Text variant='medium' className='text-sm'>
								Community Forum and Messages
							</Text>

							<Switch control={control} name='community_forum' />
						</View>

						<Text className='text-soft w-5/6 text-sm'>
							Alerts for replies, likes, and mentions in forum discussions.
						</Text>
					</View>

					{/*UPDATES */}
					<View className='p-4 rounded-xl bg-white'>
						<View className='flex-row items-center justify-between gap-3'>
							<Text variant='medium' className='text-sm'>
								Updates
							</Text>

							<Switch control={control} name='updates' />
						</View>

						<Text className='text-soft w-5/6 text-sm'>
							Get the latest updates from classore
						</Text>
					</View>
				</View>
			</ScrollView>

			<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
				<Button variant='outline' className='flex-1'>
					Reset Changes
				</Button>
				<Button className='flex-1'>Save Changes</Button>
			</View>
		</View>
	)
}

export default NotificationSettings
