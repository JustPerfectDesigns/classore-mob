import type { ChapterModuleProps } from '@/services/queries/types'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { format } from 'date-fns'
import * as React from 'react'

type QuizHistoryTabProps = {
	currentModule: ChapterModuleProps | null
}

export const QuizHistoryTab = ({ currentModule }: QuizHistoryTabProps) => {
	return (
		<View className='p-4 justify-between'>
			<View className='flex-row items-center border-b border-b-soft-200 rounded-t-lg bg-white p-4 gap-4'>
				<View className='size-10 rounded-md bg-weak items-center justify-center'>
					<IconImage source={require('@/assets/icons/calendar.svg')} className='size-5' />
				</View>

				<View>
					<Text variant='medium' className='text-main'>
						Quiz History
					</Text>
					<Text className='text-sm text-soft'>View your quiz scores here</Text>
				</View>
			</View>

			<View className='rounded-b-lg gap-4 bg-white p-4'>
				{currentModule?.quizes.length ? (
					currentModule?.quizes.map(quiz => (
						<View key={quiz.id} className='flex-row items-center gap-2'>
							<View className='size-8 rounded bg-weak items-center justify-center'>
								<IconImage
									source={require('@/assets/icons/file-history-line.svg')}
									className='size-4'
								/>
							</View>

							<Text className='text-sm text-soft'>
								You scored {quiz.score}% on{' '}
								{format(new Date(quiz.updatedOn), 'do MMM yyyy')}
							</Text>

							{quiz.is_passed ? (
								<View className='flex-row ml-auto rounded-full py-1 px-2 bg-[rgba(49,159,67,0.1)] items-center gap-1 bg-'>
									<IconImage
										source={require('@/assets/icons/x-close.svg')}
										className='size-4'
										tintColor='#319F43'
									/>
									<Text className='text-xs text-[#319F43]'>Passed</Text>
								</View>
							) : (
								<View className='flex-row ml-auto rounded-full py-1 px-2 bg-[rgba(223,28,65,0.1)] items-center gap-1 bg-'>
									<IconImage
										source={require('@/assets/icons/x-close.svg')}
										className='size-4'
										tintColor='#DF1C41'
									/>
									<Text className='text-xs text-error'>Failed</Text>
								</View>
							)}
						</View>
					))
				) : (
					<Text className='text-sm text-center text-soft'>
						You have not taken any quizzes.
					</Text>
				)}
			</View>
		</View>
	)
}
