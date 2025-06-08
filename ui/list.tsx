import {
	LegendList,
	type LegendListProps,
	type LegendListRef,
	type LegendListRenderItemProps,
} from '@legendapp/list'
import { cssInterop } from 'nativewind'
import type * as React from 'react'

interface ListProps<T> extends LegendListProps<T> {
	className?: string
	ListFooterComponentClassName?: string
	ListHeaderComponentClassName?: string
	contentContainerClassName?: string
	ref?: React.Ref<LegendListRef> | undefined
	recycleItems?: boolean
}

const List = <T,>({ recycleItems = true, ref, ...props }: ListProps<T>) => {
	return (
		<LegendList
			ref={ref}
			recycleItems={recycleItems}
			showsVerticalScrollIndicator={false}
			showsHorizontalScrollIndicator={false}
			keyboardDismissMode='on-drag'
			keyboardShouldPersistTaps='always'
			{...props}
		/>
	)
}

cssInterop(List, {
	className: {
		target: 'style',
	},
	ListFooterComponentClassName: {
		target: 'ListFooterComponentStyle',
	},
	ListHeaderComponentClassName: {
		target: 'ListHeaderComponentStyle',
	},
	contentContainerClassName: {
		target: 'contentContainerStyle',
	},
	columnWrapperClassName: {
		target: 'columnWrapperStyle',
	},
})

export { List, type LegendListRenderItemProps as ListRenderItemInfo }
