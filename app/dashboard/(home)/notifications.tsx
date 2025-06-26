import { EmptyScreen } from '@/components/empty-screen'
import { PageHeader } from '@/components/page-header'
import { CourseSkeleton } from '@/components/skeletons/course-skeleton'
import { PLACEHOLDER_DATA } from '@/constants/config'
import {
	type Notification,
	useGetNotificationsInfiniteQuery,
} from '@/services/queries/notifications'
import { useGetProfileQuery } from '@/services/queries/profile'
import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { RefreshControl } from 'react-native'

const Notifications = () => {
	const { data: user } = useGetProfileQuery()
	const { data, isPending, refetch } = useGetNotificationsInfiniteQuery()
	const notifications = data?.pages.flatMap(page => page.data.data) || []

	const [refreshing, setRefreshing] = React.useState(false)

	const onRefresh = React.useCallback(async () => {
		setRefreshing(true)

		await refetch()

		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetch])

	// const notificationIcon = (type: string)=> {
	// 	if(type.includes("study")) {
	// 		return require('@/assets/icons/book.svg')
	// 	}

	// 	if (type === AppNotificationCategory.GENERAL) {
	// 		return require('@/assets/images/icon.png')
	// 	}
	// }

	const renderItem = React.useCallback(({ item }: ListRenderItemInfo<Notification>) => {
		return (
			<View className='px-4 w-92vw mx-auto flex-row items-start gap-3 mt-4 py-5 rounded-xl bg-white'>
				<View className='size-9 items-center justify-center rounded-lg bg-weak'>
					<IconImage
						source={require('@/assets/icons/notification-line.svg')}
						className='size-5'
						tintColor='#868C98'
					/>
				</View>

				<View className='flex-1 gap-2'>
					<Text variant='medium' className='text-sm capitalize text-surface'>
						{item.notification_title}
					</Text>
					<Text
						numberOfLines={3}
						ellipsizeMode='tail'
						variant='regular'
						className='text-xs text-soft'>
						{item.notification_message}
					</Text>
				</View>
			</View>
		)
	}, [])

	const renderSkeleton = React.useCallback(
		() => (
			<View className='px-4 pt-5'>
				<CourseSkeleton className='w-full' />
			</View>
		),
		[]
	)

	return (
		<View className='flex-1 bg-weak'>
			<PageHeader title='Notifications' />
			<List
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : notifications}
				renderItem={isPending ? renderSkeleton : renderItem}
				keyExtractor={item => item.notification_id}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={onRefresh}
						tintColor={colors.primary[300]}
						progressBackgroundColor='white'
					/>
				}
				ListEmptyComponent={
					<View className='mt-6 w-92vw mx-auto'>
						<EmptyScreen
							illustration={
								<View className='items-center justify-center size-11 rounded-md bg-weak'>
									<IconImage
										source={require('@/assets/icons/notification-off.svg')}
										className='size-7'
									/>
								</View>
							}
							title={`Hi ${user?.first_name ?? ''}`}
							subtitle='You don’t have any new Notifications'
						/>
					</View>
				}
			/>
		</View>
	)
}

export default Notifications
