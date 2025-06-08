import { PageHeader } from '@/components/page-header'
import { View } from '@/ui/lean-view'
import * as React from 'react'
import { SystemBars } from 'react-native-edge-to-edge'

const Withdrawal = () => {
	return (
		<View className='flex-1 bg-weak'>
			<SystemBars style='dark' />
			<PageHeader title='Withdrawal' />
		</View>
	)
}

export default Withdrawal
