import { IconImage } from '@/ui/image'
import * as React from 'react'
import { Text, View } from 'react-native'

type AiChatBubbleProps = {
  message?: string | React.ReactNode
  isAi: boolean
  userInitials?: string
  children?: React.ReactNode
  className?: string
}

function AiLogo({ size = 28 }: { size?: number }) {
  return (
    <IconImage source={require('@/assets/icons/ai-icon-nb.svg')} style={{ width: size, height: size }} className={`w-[${size}px] h-[${size}px]`} />
  )
}

export default function AiChatBubble({ message, isAi, userInitials, children, className = '' }: AiChatBubbleProps) {
  return (
    <View className={`flex-row items-end mb-5 ${isAi ? '' : 'justify-end'} ${className}`}>
      {isAi && (
        <View className="mr-2">
          <AiLogo size={39} />
        </View>
      )}
      <View
        className={`rounded-2xl px-4 py-3 max-w-[80vw] shadow-sm ${
          isAi
            ? 'bg-white border border-[#F1EDF9] rounded-tl-none'
            : 'bg-primary-50 rounded-tr-none'
        }`}
      >
        {children ? children : <Text className="text-base text-surface">{message}</Text>}
      </View>
      {!isAi && userInitials && (
        <View className="ml-2 w-10 h-10 rounded-full bg-surface items-center justify-center">
          <Text className="text-white font-geist-bold text-sm">{userInitials}</Text>
        </View>
      )}
    </View>
  )
} 