import { View } from '@/ui/lean-view'
import { ScrollView } from 'react-native-gesture-handler'
import { twMerge } from 'tailwind-merge'
import { PageHeader } from './page-header'

interface DashboardContainerProps extends React.PropsWithChildren {
	title: string
	className?: string
	leftComponent?: React.ReactNode
}

export const DashboardContainer = ({
	children,
	title,
	className,
	leftComponent,
}: DashboardContainerProps) => {
	return (
		<ScrollView className='flex-1 bg-weak'>
			<PageHeader title={title} leftComponent={leftComponent} />

			<View className={twMerge('flex-1 p-5 pb-safe', className)}>
				{children}
			</View>
		</ScrollView>
	)
}