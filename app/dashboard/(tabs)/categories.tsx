import { Bundles } from '@/components/bundles'
import { FeaturedExams } from '@/components/featured-exams'
import { type ExamsResp, useGetExamsQuery } from '@/services/queries/school'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import * as React from 'react'
import { TextInput } from 'react-native'

const Categories = () => {
	const { data } = useGetExamsQuery()
	const bottomHeight = useBottomTabBarHeight()

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ExamsResp['data'][number]>) => (
			<Bundles title={item.examination_name} exam_id={item.examination_id} />
		),
		[]
	)

	return (
		<View className='flex-1 bg-weak android:pt-6 ios:pt-3 ios:pb-10'>
			<List
				data={data ?? []}
				renderItem={renderItem}
				contentContainerStyle={{ paddingBottom: bottomHeight }}
				contentContainerClassName='gap-6'
				keyExtractor={item => String(item.examination_id)}
				ListHeaderComponent={
					<>
						<Text variant='bold' className='text-xl w-92vw mx-auto'>
							Explore Categories
						</Text>

						{/* search bar */}
						<View className='w-92vw mx-auto'>
							<View className='absolute top-0 left-2 z-10 justify-center items-center h-full'>
								<IconImage
									source={require('@/assets/icons/search-line.svg')}
									className='size-6'
								/>
							</View>
							<TextInput
								className='bg-white py-3.5 pl-10 relative px-4 font-geist-regular rounded-lg focus:border focus:border-primary-300'
								underlineColorAndroid='transparent'
								placeholder='Search'
								placeholderTextColor='#525866'
								cursorColor={colors.primary[300]}
								clearButtonMode='while-editing'
								enterKeyHint='search'
							/>
						</View>

						{/* <View>
							<Text className='text-soft'>People also search</Text>
						</View> */}

						<FeaturedExams />
					</>
				}
				ListHeaderComponentClassName='gap-6 pt-safe'
			/>
		</View>
	)
}

export default Categories
