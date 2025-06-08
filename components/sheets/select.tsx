import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import { Text } from '@/ui/typography'
import {
	BottomSheetFlashList,
	type BottomSheetModal,
	BottomSheetView,
} from '@gorhom/bottom-sheet'
import type { ListRenderItemInfo } from '@shopify/flash-list'
import { cssInterop } from 'nativewind'
import * as React from 'react'
import { Pressable } from 'react-native'

interface SelectSheetProps {
	options: { label: string; value: string }[]
	label: string
	onSelect?: (value: string) => void
	value?: string
	snapPoints?: string[]
	stackBehavior?: 'push' | 'replace' | 'switch'
	ref?: React.Ref<BottomSheetModal> | undefined
}

type ListItem = ListRenderItemInfo<SelectSheetProps['options'][number]>
const SNAP_POINTS = ['90%']

cssInterop(BottomSheetView, {
	className: 'style',
})

export const SelectSheet = ({
	options,
	label,
	onSelect,
	value,
	snapPoints,
	stackBehavior = 'switch',
	ref,
}: SelectSheetProps) => {
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const renderItem = React.useCallback(
		({ item, index }: ListItem) => {
			const lastItem = index === options.length - 1
			const selected = item.value === value

			return (
				<Pressable
					onPress={() => {
						onSelect?.(item.value)
						// @ts-expect-error
						ref.current?.close()
					}}
					className={`flex-row py-4 active:opacity-80 items-center justify-between gap-2 ${
						lastItem ? 'border-b-0' : 'border-b border-b-soft-200'
					}`}>
					<Text
						variant='medium'
						className={`text-sm ${selected ? 'text-primary-300' : 'text-sub'}`}>
						{item.label}
					</Text>

					{selected ? (
						<IconImage
							source={require('@/assets/icons/check-circle.svg')}
							className='size-5'
						/>
					) : null}
				</Pressable>
			)
		},
		[onSelect, options, value]
	)

	return (
		<BottomSheet
			stackBehavior={stackBehavior}
			ref={ref}
			snapPoints={snapPoints ?? SNAP_POINTS}>
			<BottomSheetFlashList
				data={options}
				showsVerticalScrollIndicator={false}
				showsHorizontalScrollIndicator={false}
				keyExtractor={o => o.value}
				renderItem={renderItem}
				estimatedItemSize={30}
				contentContainerClassName='pb-safe-offset-1'
				ListHeaderComponent={
					<Text variant='bold' className='text-lg py-2'>
						{label}
					</Text>
				}
			/>
		</BottomSheet>
	)
}
