import { usePagination } from '@/hooks/use-pagination'
import { colors } from '@/theme/colors'
import { Pressable } from 'react-native'
import { IconImage } from './image'
import { View } from './lean-view'
import { Text } from './typography'

type PaginationProps = {
	totalPage?: number
}

export const Pagination = ({ totalPage = 10 }: PaginationProps) => {
	const {
		range: pages,
		active,
		setPage,
		previous,
		next,
	} = usePagination({
		total: totalPage,
		page: 1,
	})

	return (
		<View className='flex-row justify-center items-center pb-6 gap-2 mt-5'>
			<Pressable
				android_disableSound
				disabled={active === 1}
				accessibilityLabel='Go to previous page'
				onPress={previous}
				className='items-center justify-center disabled:opacity-50 bg-white rounded-md size-10'>
				<IconImage
					source={require('@/assets/icons/chevron-left.svg')}
					className='size-3'
					tintColor={colors.soft}
				/>
			</Pressable>

			{pages.map((page, index) => {
				const isActive = page === active

				if (page === 'dots') {
					return (
						<Text
							className='text-center rounded-md size-8'
							key={`ts_${page}${
								// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
								index
							}`}>
							...
						</Text>
					)
				}

				return (
					<Pressable
						onPress={() => setPage(page)}
						className={`items-center justify-center rounded-md size-10 ${
							isActive ? 'bg-primary-300' : 'bg-white'
						}`}
						key={page}
						android_disableSound>
						<Text
							className={`text-sm ${
								isActive
									? 'text-white font-geist-medium'
									: 'text-sub font-geist-regular'
							}`}>
							{page}
						</Text>
					</Pressable>
				)
			})}

			<Pressable
				android_disableSound
				disabled={active === totalPage}
				accessibilityLabel='Go to next page'
				onPress={next}
				className='items-center justify-center disabled:opacity-50 bg-white rounded-md size-10'>
				<IconImage
					source={require('@/assets/icons/chevron-right.svg')}
					className='size-3'
				/>
			</Pressable>
		</View>
	)
}