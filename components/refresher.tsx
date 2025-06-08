import { colors } from '@/theme/colors'
import { RefreshControl } from 'react-native'

type RefresherProps = {
	refreshing: boolean
	onRefresh: () => void
}

export const Refresher = ({ refreshing, onRefresh }: RefresherProps) => {
	return (
		<RefreshControl
			refreshing={refreshing}
			title='Refreshing...'
			colors={[colors.primary[300]]}
			tintColor={colors.primary[300]}
			titleColor={colors.primary[300]}
			onRefresh={onRefresh}
		/>
	)
}
