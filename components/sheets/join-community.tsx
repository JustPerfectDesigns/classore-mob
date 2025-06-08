import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'

const SNAP_POINT = ['48%']

export const JoinCommunitySheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => {
		return (
			<BottomSheet ref={ref} snapPoints={SNAP_POINT} className='gap-4'>
				<Text variant='bold' className='text-2xl w-5/6 text-surface'>
					Join Community
				</Text>

				<Image
					source={require('@/assets/images/community.png')}
					className='w-full h-28'
					contentFit='cover'
				/>

				<Text className='text-soft text-sm py-4'>
					By joining the community, it means you agree to Classore community
					terms and conditions while learning and making friends.
				</Text>

				<View className='border-t mb-[45] border-t-soft-200 pt-4'>
					<Button>Yes, I agree</Button>
				</View>
			</BottomSheet>
		)
	}
)