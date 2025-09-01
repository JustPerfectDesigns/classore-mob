import * as React from 'react'
import { Pressable, Text } from 'react-native'

type AiOptionButtonProps = {
  label: string
  selected: boolean
  onPress: () => void
  className?: string
}

export default function AiOptionButton({ label, selected, onPress, className = '' }: AiOptionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      className={`px-5 py-2 rounded-full border mb-2 items-center justify-center ${
        selected
          ? 'border-[#6F42C1] bg-[#F1EDF9] text-[#6F42C1]' // purple border/text
          : 'border-soft-200 bg-white text-surface'
      } ${className}`}
      style={{ minWidth: 120 }}
    >
      <Text className={`text-base font-geist-medium ${selected ? 'text-[#6F42C1]' : 'text-surface'}`}>{label}</Text>
    </Pressable>
  )
} 