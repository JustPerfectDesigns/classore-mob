import { GraduateCapIcon } from '@/assets/icons/graduate-cap'
import { Courses } from '@/components/courses'
import { EmptyScreen } from '@/components/empty-screen'
import { ErrorScreen } from '@/components/error-screen'
import { EMPTY_ARRAY } from '@/constants/config'
import type { UserProps } from '@/services/queries/auth'
import { useGetProfileQuery } from '@/services/queries/profile'
import { colors } from '@/theme/colors'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { RefreshControl } from 'react-native'

type RenderTimeline = ListRenderItemInfo<UserProps['user_details']['time_line'][number]>

const MyCourses = () => {
	const { data: profile, isPending, isError, refetch } = useGetProfileQuery()
	const bottomHeight = useBottomTabBarHeight()
	const router = useRouter()
	const [refreshing, setRefreshing] = React.useState(false)

	const renderItem = React.useCallback(
		({ item }: RenderTimeline) => <Courses bundle={item} />,
		[]
	)

	const onRefresh = React.useCallback(() => {
		setRefreshing(true)

		refetch()

		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetch])
	if (isPending) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Spinner
					color={colors.primary[300]}
					className='flex-col gap-1.5'
					text='Getting your course...'
				/>
			</View>
		)
	}

	if (isError) {
		return <ErrorScreen hasFooter={false} />
	}

	return (
		<View className='flex-1 android:pt-6 ios:pt-3 ios:pb-10 bg-weak'>
			<List
				data={profile?.time_line ?? EMPTY_ARRAY}
				keyExtractor={(item, index) => String(index)}
				renderItem={renderItem}
				contentContainerStyle={{
					paddingBottom: bottomHeight + 10,
				}}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						tintColor={colors.primary[300]}
						progressBackgroundColor='white'
					/>
				}
				ListHeaderComponentClassName='pt-safe'
				ListHeaderComponent={
					<>
						<View className='flex-row items-center px-5 pb-4 justify-between gap-2'>
							<Text variant='bold' className='text-2xl'>
								My Courses
							</Text>

							{/* <Pressable
								accessibilityLabel="Search courses"
								className="flex-row items-center justify-center gap-2 size-10 rounded-full bg-white"
							>
								<IconImage
									source={require("@/assets/icons/search-line.svg")}
									className="size-6"
								/>
							</Pressable> */}
						</View>

						{/* <ContinueLearning /> */}

						{/* <Tabs selectedTab={active} setSelectedTab={setActive} tabs={tabs} /> */}
					</>
				}
				ListEmptyComponent={
					<EmptyScreen
						title='No Course Found'
						subtitle='You have not enrolled in any of our courses yet.'
						illustration={<GraduateCapIcon color='#868C98' />}
						btnLabel='Explore Available Courses'
						btnVariant='default'
						onPress={() => router.navigate('/dashboard/categories')}
					/>
				}
			/>
		</View>
	)
}

export default MyCourses
