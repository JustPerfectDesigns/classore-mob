import { colors } from '@/theme/colors'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import * as React from 'react'
import { Pressable, TextInput } from 'react-native'
import Animated, {
	useAnimatedStyle,
	withSpring,
	withTiming,
} from 'react-native-reanimated'

type SearchProps = {
	className?: string
	value: string
	setValue: React.Dispatch<React.SetStateAction<string>>
	// onChangeText: (value: string) => void
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export const Search = ({ className, value, setValue }: SearchProps) => {
	const [show, setShow] = React.useState(false)

	const searchAnimation = useAnimatedStyle(() => {
		return {
			opacity: withTiming(show ? 1 : 0),
			transform: [
				{
					translateX: withTiming(show ? 0 : -300, {
						duration: 400,
					}),
				},
			],
		}
	})

	const buttonAnimation = useAnimatedStyle(() => {
		return {
			opacity: withSpring(show ? 0 : 1),
			transform: [
				{
					scale: withSpring(show ? 0 : 1),
				},
			],
		}
	})

	const onClose = () => {
		setShow(false)
		setValue('')
	}

	return (
		<>
			<AnimatedPressable
				style={buttonAnimation}
				accessibilityLabel='Search'
				onPress={() => setShow(true)}
				className='flex-row items-center justify-center gap-2 rounded-full bg-white'>
				<IconImage source={require('@/assets/icons/search-line.svg')} className='size-6' />
			</AnimatedPressable>

			<Animated.View
				style={searchAnimation}
				pointerEvents={show ? 'auto' : 'none'}
				className='mx-5 android:pt-6 ios:pt-3 absolute top-0 left-0 right-0 z-50 flex-row items-center gap-3'>
				<View className='flex-1'>
					<View className='absolute top-0 left-2 z-10 justify-center items-center h-full'>
						<IconImage
							source={require('@/assets/icons/search-line.svg')}
							className='size-6'
						/>
					</View>
					<TextInput
						className='bg-weak py-3.5 pl-10 relative px-3.5 font-geist-regular rounded-lg focus:border focus:border-primary-300'
						underlineColorAndroid='transparent'
						placeholder='Search'
						value={value}
						onChangeText={value => setValue(value)}
						placeholderTextColor='#525866'
						cursorColor={colors.primary[300]}
						clearButtonMode='while-editing'
						enterKeyHint='search'
						autoCapitalize='none'
						autoCorrect={false}
						autoComplete='off'
						enablesReturnKeyAutomatically
					/>
				</View>

				<Pressable
					onPress={onClose}
					className='p-2 bg-weak items-center justify-center rounded-full size-8'>
					<IconImage
						source={require('@/assets/icons/x-close.svg')}
						className='size-5'
						tintColor='#0D0D0D'
					/>
				</Pressable>
			</Animated.View>
		</>
	)
}