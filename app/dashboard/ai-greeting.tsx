import { BackBtn } from '@/components/back-btn'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

function AiIcon({ size = 80 }: { size?: number }) {
  return (
    <LinearGradient
      colors={['#6F42C1', '#F67F36']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, justifyContent: 'center', alignItems: 'center' }}
    >
      {/* Replace with actual icon SVG */}
      <View style={{ width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3, backgroundColor: '#fff' }} />
    </LinearGradient>
  )
}

const AiGreetingScreen = () => {
  const router = useRouter()
  const userName = 'John' // This should come from user profile or params

  const handleLetsGo = () => {
    router.push('/dashboard/ai-chat')
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-5 pt-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-8">
          <BackBtn />
          <Text className="font-geist-bold text-lg text-surface">AI Playground</Text>
          <View style={{ width: 60 }} /> {/* Spacer for centering */}
        </View>

        {/* Content */}
        <View className="flex-1 items-center justify-center">
          <AiIcon size={80} />
          <Text className="font-geist-bold text-2xl text-surface mt-6 mb-3">Hi {userName}!</Text>
          <Text className="font-geist-bold text-lg text-surface mb-4">Ready to learn?</Text>
          <Text className="text-base text-sub text-center leading-6 max-w-sm">
            I'm here to help you with your studies. Let's start by understanding your learning level.
          </Text>
        </View>

        {/* Button */}
        <View className="pb-8">
          <Pressable
            onPress={handleLetsGo}
            className="bg-[#6F42C1] py-4 rounded-lg items-center active:opacity-50"
          >
            <Text className="font-geist-bold text-white text-base">Let's Go!</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}

export default AiGreetingScreen 