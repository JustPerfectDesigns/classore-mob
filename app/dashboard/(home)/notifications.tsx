import { DashboardContainer } from '@/components/dashboard-container'
import { EmptyScreen } from '@/components/empty-screen'
import { useGetProfileQuery } from '@/services/queries/profile'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import * as React from 'react'

const Notifications = () => {
	const { data: user } = useGetProfileQuery()

	return (
		<DashboardContainer title='Notifications'>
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
				subtitle='You have no notifications'
			/>
		</DashboardContainer>
	)
}

export default Notifications