import AiChatBubble from '@/components/ai/ai-chat-bubble'
import AiOptionButton from '@/components/ai/ai-option-button'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

function AiIcon({ size = 28 }: { size?: number }) {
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

function MenuIcon({ size = 24 }: { size?: number }) {
  // Simple hamburger menu icon
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2, marginBottom: 4 }} />
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2, marginBottom: 4 }} />
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2 }} />
    </View>
  )
}

const initialChat = [
  { isAi: true, message: "Hi John, What's your learning level?" },
]
const options = ['Beginner', 'Intermediate', 'Advanced', "I'm not sure"]

const AiChatScreen = () => {
  const router = useRouter()
  const [chat, setChat] = React.useState(initialChat)
  const [selected, setSelected] = React.useState<string | null>(null)

  const handleOpenDrawer = () => {
    router.push('/dashboard/ai-exam-drawer')
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pt-4 pb-2 bg-white border-b border-soft-200">
        <View className="flex-row items-center gap-2">
          <AiIcon size={28} />
          <Text className="font-geist-bold text-lg text-surface ml-2">My AI Tutor</Text>
        </View>
        <Pressable onPress={handleOpenDrawer} hitSlop={12}>
          <MenuIcon size={24} />
        </Pressable>
      </View>

      {/* Chat Area */}
      <ScrollView className="flex-1 px-4 py-2 bg-[#FAF8FF]" contentContainerStyle={{ paddingBottom: 24 }}>
        {chat.map((item, idx) => (
          <AiChatBubble
            key={idx}
            isAi={item.isAi}
            userInitials={item.isAi ? undefined : 'JA'}
            message={item.message}
          />
        ))}
        {/* Option Buttons */}
        <View className="mt-2">
          {options.map(option => (
            <AiOptionButton
              key={option}
              label={option}
              selected={selected === option}
              onPress={() => setSelected(option)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default AiChatScreen 