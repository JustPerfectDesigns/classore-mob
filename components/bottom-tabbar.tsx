import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export const BottomTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
	return (
		<View className='gap-4 bg-white w-full self-center px-2 pb-safe android:pb-safe-offset-2 border-t border-t-soft-200'>
			<View className='w-92vw mx-auto flex-row items-center justify-between'>
				{state.routes.map((route, index) => {
					const { options } = descriptors[route.key]
					const isFocused = state.index === index

					const onPress = () => {
						const event = navigation.emit({
							type: 'tabPress',
							target: route.key,
							canPreventDefault: true,
						})

						if (!isFocused && !event.defaultPrevented) {
							navigation.navigate(route.name)
						}
					}

					let icon
					let name
					switch (route.name) {
						case 'index':
							icon = require('@/assets/icons/home-line.svg')
							break
						case 'categories':
							icon = require('@/assets/icons/layout-grid-line.svg')
							break
						case 'my-courses':
							icon = require('@/assets/icons/graduation-cap-line.svg')
							break
						case 'forum':
							icon = require('@/assets/icons/team-line.svg')
							break
						case 'more':
							icon = require('@/assets/icons/more-fill.svg')
							break
					}

					switch (route.name) {
						case 'index':
							name = 'Home'
							break
						case 'categories':
							name = 'Categories'
							break
						case 'my-courses':
							name = 'My Courses'
							break
						case 'forum':
							name = 'Forum'
							break
						case 'more':
							name = 'More'
							break
					}

					return (
						<AnimatedPressable
							hitSlop={12}
							key={route.key}
							onPress={onPress}
							className='pt-2.5 active:opacity-50 justify-center items-center'>
							<IconImage
								source={icon}
								tintColor={isFocused ? colors.primary[300] : '#868C98'}
								className='size-7'
							/>
							<Text
								className={`text-sm ${
									isFocused
										? 'text-primary-300 font-geist-bold'
										: 'text-[#868C98] font-geist-regular'
								}`}>
								{name}
							</Text>
						</AnimatedPressable>
					)
				})}
			</View>
		</View>
	)
}
