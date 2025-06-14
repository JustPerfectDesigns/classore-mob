import { capitalize } from '@/lib/string'
import { useGetProfileQuery } from '@/services/queries/profile'
import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { TakeQuizSheet } from './take-quiz'

const SNAP_POINT = ['35%']

type QuizAlertSheetProps = {
	currentChapterId: string
	currentModuleId: string
}

export const QuizAlertSheet = React.forwardRef<BottomSheetModal, QuizAlertSheetProps>(
	(props, ref) => {
		const { currentChapterId, currentModuleId } = props
		const { data } = useGetProfileQuery()
		const startQuizRef = React.useRef<BottomSheetModal>(null)

		return (
			<>
				<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-4'>
					<Text variant='bold' className='text-xl w-5/6 text-surface'>
						Quiz Alert
					</Text>

					<View className='p-4 rounded-lg bg-weak'>
						<Text className='text-soft text-sm'>
							Hey {capitalize(data?.first_name ?? '')}, you have to take a quiz after
							every lesson. Score 70% and above to qualify for the next one. You've
							got this!
						</Text>
					</View>

					<View className='flex-row gap-4 border-t mb-[45] border-t-soft-200 pt-4'>
						<Button
							// @ts-expect-error
							onPress={() => ref?.current?.dismiss()}
							variant='outline'
							className='flex-1'>
							Cancel
						</Button>
						<Button className='flex-1' onPress={() => startQuizRef.current?.present()}>
							Take Quiz
						</Button>
					</View>
				</BottomSheet>

				<TakeQuizSheet
					ref={startQuizRef}
					currentChapterId={currentChapterId}
					currentModuleId={currentModuleId}
				/>
			</>
		)
	}
)
