import { IconImage } from '@/ui/image'
import * as React from 'react'
import { Pressable, View } from 'react-native'

type FloatingButtonAiProps = { onPress: () => void }
export function FloatingButtonAi({ onPress }: FloatingButtonAiProps) {
  return (
    <View className="absolute right-5 bottom-8 z-50">
      {/* <LinearGradient
        colors={["#F17B2C", "#6F42C100"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 2, borderRadius: 32 }}
      > */}
        <Pressable
          onPress={onPress}
          className="bg-white w-16 h-16 rounded-full items-center justify-center"
          android_ripple={{ color: '#F17B2C22', borderless: true }}
        >
          <IconImage source={require('@/assets/icons/ai-logo.svg')} className="w-16 h-16 bg-white rounded-full items-center justify-center shadow" />
        </Pressable>
      {/* </LinearGradient> */}
    </View>
  )
}

export default FloatingButtonAi 