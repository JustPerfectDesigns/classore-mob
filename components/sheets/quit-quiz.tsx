import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { router } from 'expo-router'
import { dismiss } from 'expo-router/build/global-state/routing'
import * as React from 'react'

const SNAP_POINT = ['33%']

export const QuitQuizSheet = React.forwardRef<BottomSheetModal, unknown>((props, ref) => {
	return (
		<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-4'>
			<Text variant='bold' className='text-xl w-5/6 text-surface'>
				Quit?
			</Text>

			<View className='p-4 rounded-lg bg-weak'>
				<Text className='text-soft text-sm'>
					Are you sure you want to quit your quiz now? Please note that you will lose an
					attempt by quitting.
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
				<Button
					className='flex-1'
					onPress={() => {
						dismiss()
						router.back()
					}}>
					I Understand, Quit
				</Button>
			</View>
		</BottomSheet>
	)
})
