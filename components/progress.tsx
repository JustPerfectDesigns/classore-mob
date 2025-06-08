import { colors } from '@/theme/colors'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { cssInterop } from 'nativewind'
import { StyleSheet } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

type ProgressProps = {
	title: string
	label: string
	size?: number
	value?: number
	color?: string
	svgFill?: string
}

cssInterop(Svg, {
	className: {
		target: 'style',
	},
})
export const Progress = ({
	title,
	label,
	size = 81,
	value = 0,
	color = colors.primary[300],
	svgFill = colors.primary[50],
}: ProgressProps) => {
	const axis = size / 2
	const radius = size / 2
	const circumference = 2 * Math.PI * radius
	const offset = circumference - (value / 100) * circumference

	const fill = value > 0 ? svgFill : colors.weak

	return (
		<View className='gap-3 justify-center items-center flex-1'>
			<View
				style={{ width: size, height: size }}
				className='rounded-full overflow-hidden justify-center items-center bg-weak'>
				<Svg
					style={{
						width: size,
					}}
					className='aspect-square -rotate-90 overflow-hidden rounded-full'>
					<Circle
						cx={axis}
						cy={axis}
						r={radius}
						fill={fill}
						stroke={color}
						strokeWidth={size}
						strokeDasharray={circumference}
						strokeDashoffset={offset}
						strokeLinecap='butt'
					/>
				</Svg>

				<View
					style={styles.inner}
					className='size-14 absolute justify-center items-center rounded-full bg-white'>
					<Text variant='bold' className='text-center text-main'>
						{label}
					</Text>
				</View>
			</View>

			<Text className='text-sm text-soft text-center'>{title}</Text>
		</View>
	)
}

const styles = StyleSheet.create({
	inner: {
		boxShadow: '0px 4px 4px 0px rgba(0,0,0,0.1)',
	},
})
