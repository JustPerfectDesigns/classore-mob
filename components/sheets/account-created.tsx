	 import { BottomSheet } from '@/ui/bottom-sheet'
import { Button } from '@/ui/button'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { Image } from 'expo-image'
import { Link } from 'expo-router'
import * as React from 'react'

const SNAP_POINT = ['60%']

export const AccountCreatedSheet = React.forwardRef<BottomSheetModal, any>(
	(props, ref) => (
		<BottomSheet snapPoints={SNAP_POINT} ref={ref} className='gap-2'>
			<Image
				source={require('@/assets/images/user-badge.png')}
				style={{ width: 64, height: 64 }}
			/>

			<Text variant='bold' className='text-2xl w-5/6 text-surface'>
				Account Created Successfully
			</Text>

			<Text className='text-soft w-11/12'>
				Welcome to Classore, let’s get started with your study interest. Explore
				all study options while preparing for your exams
			</Text>

			<View className='pt-4 mb-[45]'>
				<Link href='/signup/studying-for' replace asChild>
					<Button>Let's Explore</Button>
				</Link>
			</View>
		</BottomSheet>
	)
)