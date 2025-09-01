import GridBg from '@/assets/illustrations/grid-bg'
import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import * as React from 'react'
import { Pressable, Text, View } from 'react-native'

const features = [
  {
    icon: '📚',
    text: 'Master any topic with smart explanations',
  },
  {
    icon: '🧠',
    text: 'See diagrams, steps, and examples — visually',
  },
  {
    icon: '💬',
    text: 'Chat with Classore AI like a real teacher',
  },
]

type ModalAiWelcomeProps = {
  onClose: () => void
  onGetStarted: () => void
}

const SNAP_POINTS = ['60%']

const ModalAiWelcome = React.forwardRef<any, ModalAiWelcomeProps>(
  ({ onClose, onGetStarted }, ref) => {
    return (
      <BottomSheet ref={ref} snapPoints={SNAP_POINTS}>
        <View className="px-5 pt-6 pb-2 relative">
          {/* Subtle grid background */}
          <View className="absolute inset-0 z-0 opacity-20 pointer-events-none">
            <GridBg />
          </View>
          <View className="flex-col items-start mb-4 z-10">
            <View className="">
              <IconImage source={require('@/assets/icons/ai-logo.svg')} className="w-16 h-16" />
              <Text className="font-geist-bold text-xl mt-2 text-surface">Welcome to Classore AI</Text>
            </View>
          </View>
          <View className="bg-[#F6F8FA] rounded-xl p-3 mb-6 z-10">
            {features.map((feature, idx) => (
              <View key={feature.text} className={`flex-row items-center py-2 px-2 ${idx < features.length - 1 ? 'border-b border-[#ECE9F3]' : ''}`}>
                <Text className="text-xl mr-3">{feature.icon}</Text>
                <Text className="flex-1 text-base text-surface font-geist-medium">{feature.text}</Text>
                <Text className="text-lg text-[#C1B6E3] ml-2">→</Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={onGetStarted}
            className="bg-[#6F42C1] py-4 rounded-lg items-center active:opacity-50 z-10"
          >
            <Text className="font-geist-bold text-white text-base">Get Started</Text>
          </Pressable>
        </View>
      </BottomSheet>
    )
  }
)

export default ModalAiWelcome 