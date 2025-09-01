// import GridBg from '@/assets/illustrations/grid-bg'
// import * as React from 'react'
// import { Pressable, Text, View } from 'react-native'

// export interface RightSheetProps {
//   open: boolean
//   onClose: () => void
//   children: React.ReactNode
//   width?: number
// }

// export function RightSheet({ open, onClose, children, width = 340 }: RightSheetProps) {
//   return (
//     <View
//       className="fixed inset-0 z-50"
//       style={{ display: open ? 'flex' : 'none' }}
//     >
//       {/* Overlay */}
//       <View className="absolute inset-0 bg-black/30" pointerEvents="box-none" />
//       {/* Right Sheet */}
//       <View
//         className="absolute top-0 right-0 bottom-0 bg-white shadow-xl rounded-l-2xl border border-[#E2E4E9]"
//         style={{ width, height: '100%', elevation: 24 }}
//       >
//         {/* Subtle grid background at the top */}
//         <View className="absolute left-0 right-0 top-0 h-32 z-0 opacity-20 pointer-events-none">
//           <GridBg />
//         </View>
//         {/* Floating Close Button */}
//         <Pressable
//           onPress={onClose}
//           hitSlop={12}
//           style={{ position: 'absolute', top: 18, right: 18, zIndex: 20 }}
//         >
//           <View className="bg-white size-8 rounded-full items-center justify-center border border-[#E2E4E9]">
//             <Text style={{ fontSize: 24, color: '#868C98', lineHeight: 18, textAlign: 'center' }}>×</Text>
//           </View>
//         </Pressable>
//         {/* Header */}
//         <View className="flex-row items-center px-5 pt-6 pb-2 z-10">
//           <Text className="font-geist-bold text-lg text-surface">My Exams</Text>
//         </View>
//         <View className="border-b border-[#E2E4E9] mx-5" />
//         {/* Content */}
//         <View className="flex-1 z-10">
//           {children}
//         </View>
//       </View>
//     </View>
//   )
// } 

// //right-sheet.tsx

// import GridBg from '@/assets/illustrations/grid-bg'
// import * as React from 'react'
// import { Pressable, Text, View } from 'react-native'

// export interface RightSheetProps {
//   open: boolean
//   onClose: () => void
//   children: React.ReactNode
//   width?: number
// }

// export function RightSheet({ open, onClose, children, width = 340 }: RightSheetProps) {
//   if (!open) return null

//   return (
//     <View className="absolute inset-0 z-50">
//       {/* Overlay */}
//       <Pressable 
//         className="absolute inset-0 bg-black/30" 
//         onPress={onClose}
//         style={{ flex: 1 }}
//       />

//       {/* Right Sheet */}
//       <View
//         className="absolute top-0 right-0 bottom-0 bg-white shadow-xl"
//         style={{ 
//           width, 
//           height: '100%', 
//           elevation: 24,
//           shadowColor: '#000',
//           shadowOffset: { width: -2, height: 0 },
//           shadowOpacity: 0.1,
//           shadowRadius: 8,
//         }}
//       >
//         {/* Subtle grid background at the top */}
//         <View className="absolute left-0 right-0 top-0 h-32 z-0 opacity-10 overflow-hidden">
//           <GridBg />
//         </View>

//         {/* Floating Close Button */}
//         <Pressable
//           onPress={onClose}
//           hitSlop={12}
//           className="absolute top-4 right-4 z-20 bg-white w-8 h-8 rounded-full items-center justify-center border border-[#E2E4E9] shadow-sm"
//         >
//           <Text className="text-[#868C98] text-lg leading-none">×</Text>
//         </Pressable>

//         {/* Header */}
//         <View className="px-5 pt-6 pb-4 z-10">
//           <Text className="font-geist-bold text-lg text-[#0A0D14]">My Exams</Text>
//         </View>

//         {/* Divider */}
//         <View className="h-px bg-[#E2E4E9] mx-5 mb-4" />

//         {/* Content */}
//         <View className="flex-1 z-10">
//           {children}
//         </View>
//       </View>
//     </View>
//   )
// }

import GridBg from '@/assets/illustrations/grid-bg'
import { GradientRenderer } from '@/components/gradient-renderer'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import * as React from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import { twMerge } from 'tailwind-merge'

type Variants = 'primary' | 'secondary' | 'destructive' | 'success'

export interface RightSheetProps {
  open: boolean
  onClose: () => void
  children: React.ReactNode
  width?: number
  title?: string
  className?: string
  variant?: Variants
}

const gradients: Record<Variants, string[]> = {
  primary: [
    'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
    'linear-gradient(180deg, rgba(111, 66, 193, 0.092) 2.11%, rgba(111, 66, 193, 0) 21.34%)',
  ],
  secondary: [
    'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
    'linear-gradient(360deg, rgba(111, 66, 193, 0) 47.43%, rgba(246, 127, 54, 0.12) 100%)',
  ],
  destructive: [
    'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
    'linear-gradient(180deg, rgba(223, 28, 65, 0.092) 2.11%, rgba(223, 28, 65, 0) 21.34%)',
  ],
  success: [
    'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
    'linear-gradient(180deg, rgba(49, 159, 67, 0.098) 2.11%, rgba(49, 159, 67, 0) 48.08%)',
  ],
}

export function RightSheet({
  open,
  onClose,
  children,
  width = 340,
  title = "My Exams",
  className,
  variant = 'primary'
}: RightSheetProps) {
  if (!open) return null

  return (
    <View className="absolute inset-0 z-50">
      {/* Backdrop - matches BottomSheet opacity */}
      <Pressable
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        onPress={onClose}
      />
      {/* Right Sheet - remove any top/bottom padding/gap */}
      <View
        className="absolute top-0 right-0 bottom-0 bg-white shadow-xl border border-[#E2E4E9]"
        style={{ width }}
      >
        <View style={styles.contentContainer}>
          <GradientRenderer
            className={twMerge('rounded-l-xl p-0', className)}
            cssGradients={gradients[variant]}
          >
            {/* Grid Background - exactly like BottomSheet */}
            <View className='absolute -top-80 left-0 z-0'>
              <GridBg />
            </View>

            {/* Close Button - exactly like BottomSheet */}
            <Pressable
              onPress={onClose}
              accessibilityLabel='Close'
              className='bg-white ml-auto size-10 my-8 mr-8 rounded-full items-center justify-center'>
              <IconImage
                source={require('@/assets/icons/x-close.svg')}
                style={{
                  width: 18,
                  height: 18,
                }}
              />
            </Pressable>

            {/* Header */}
            <View className="px-5 z-10">
              <Text className="font-geist-bold text-lg text-[#0A0D14] mb-4">{title}</Text>
            </View>

            {/* Divider */}
            <View className="h-px bg-[#E2E4E9] mx-5 mb-4" />

            {/* Content */}
            {children}
          </GradientRenderer>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  contentContainer: {
    flex: 1,
    padding: 0,
    position: 'relative',
  },
})