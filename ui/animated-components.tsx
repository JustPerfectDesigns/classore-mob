import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { Image } from './image'
import { Text } from './typography'

export const AnimatedPressable = Animated.createAnimatedComponent(Pressable)
export const AnimatedImage = Animated.createAnimatedComponent(Image)
export const AnimatedText = Animated.createAnimatedComponent(Text)
