import AiChatBubble from '@/components/ai/ai-chat-bubble'
import AiOptionButton from '@/components/ai/ai-option-button'
import { BottomSheet } from '@/ui/bottom-sheet'
import { IconImage } from '@/ui/image'
import { RightSheet } from '@/ui/right-sheet'
import { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { useEffect, useRef, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
const topics = [
  'Algebra', 'Arithmetic', 'Calculus', 'Fractions, Decimals & Percentages', 'Geometry',
  'Graphs & Functions', 'Linear & Quadratic Equations', 'Matrices', 'Mensuration (Area, Volume)',
  'Number Bases', 'Probability', 'Ratio & Proportion', 'Sequences and Series', 'Sets',
  'Simultaneous Equations', 'Statistics', 'Trigonometry', 'Vectors', 'I want to master it'
]

const exams = [
  { name: 'JAMB', subjects: ['Mathematics', 'English', 'Chemistry', 'Physics'] },
  { name: 'TOEFL', subjects: ['Reading', 'Writing', 'Speaking', 'Listening'] },
  { name: 'GRE', subjects: ['Quantitative', 'Verbal', 'Analytical Writing'] },
]

function MenuIcon({ size = 24 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2, marginBottom: 4 }} />
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2, marginBottom: 4 }} />
      <View style={{ width: size, height: 3, backgroundColor: '#6F42C1', borderRadius: 2 }} />
    </View>
  )
}

const chatFlow = [
  {
    ai: "Hi John, What's your learning level?",
    options: ['Beginner', 'Intermediate', 'Advanced', "I'm not sure"],
  },
  {
    ai: 'Which course are you starting with?',
    options: ['JAMB', 'WAEC', 'IELTS', 'TOEFL'],
  },
  {
    ai: 'What subject are you working on first?',
    options: ['Mathematics', 'English', 'Chemistry', 'Physics'],
  },
  {
    ai: 'How confident are you in this subject?',
    options: [
      "I'm struggling",
      "I'm okay, but need help sometimes",
      "I just need quick answers",
      "I want to master it",
    ],
  },
  {
    ai: `Alright, let's select a topic to begin with`,
    options: [
      'Algebra',
      'Arithmetic',
      'Calculus',
      'Fractions, Decimals & Percentages',
      'Geometry',
      'See more',
    ],
    isTopic: true,
  },
  {
    ai: (topic: string) => `Let's start with basics of ${topic}`,
    options: ["I'm ready 🚀"],
  },
]

const userInitials = 'JA'

const AiTutorScreen = () => {
  const router = useRouter()
  const [showGreeting, setShowGreeting] = useState(true)
  const [step, setStep] = useState(0)
  const [chat, setChat] = useState<any[]>([])
  const [userName] = useState('John')
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [showTopicSheet, setShowTopicSheet] = useState(false)
  const [showExamSheet, setShowExamSheet] = useState(false)
  const [topicSearch, setTopicSearch] = useState('')
  const [input, setInput] = useState('')
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const topicSheetRef = useRef<BottomSheetModal>(null)
  const [expandedExam, setExpandedExam] = useState<string | null>('JAMB')
  const [isHandRaised, setIsHandRaised] = useState(false)
  const [isRecording, setIsRecording] = useState(false)

  useEffect(() => {
    if (!showGreeting && step < chatFlow.length) {
      const flow = chatFlow[step]
      let aiMsg = typeof flow.ai === 'function' ? flow.ai(selectedTopic || '') : flow.ai
      setChat(prev => [...prev, { isAi: true, message: aiMsg }])
    }
    // eslint-disable-next-line
  }, [step, showGreeting])

  useEffect(() => {
    StatusBar.setHidden(showExamSheet, 'slide');
    return () => {
      StatusBar.setHidden(false, 'slide');
    };
  }, [showExamSheet]);

  function handleOption(option: string) {
    setSelectedOption(option)
    setChat(prev => [...prev, { isAi: false, message: option }])
    if (option === 'See more') {
      topicSheetRef.current?.present()
      return
    }
    if (chatFlow[step].isTopic) setSelectedTopic(option)
    setTimeout(() => {
      setSelectedOption(null)
      setStep(s => s + 1)
    }, 500)
  }

  function handleTopicPick(topic: string) {
    topicSheetRef.current?.dismiss()
    setSelectedTopic(topic)
    setSelectedOption(topic)
    setChat(prev => [...prev, { isAi: false, message: topic }])
    setTimeout(() => {
      setSelectedOption(null)
      setStep(s => s + 1)
    }, 500)
  }

  function handleExamToggle(examName: string) {
    setExpandedExam(expandedExam === examName ? null : examName)
  }

  if (showGreeting) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 pt-4 pb-2 bg-white">
          <View className="flex-row items-center">
            <View className="mr-2">
              <IconImage source={require('@/assets/icons/ai-icon-nb.svg')} className="w-8 h-8" />
            </View>
            <Text className="font-geist-bold text-lg text-surface">My AI Tutor</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <View className="w-10 h-10 rounded-full bg-[#23272F] items-center justify-center">
              <Text className="text-white font-geist-bold">JA</Text>
            </View>
            <Pressable hitSlop={12} onPress={() => setShowExamSheet(true)}>
              <MenuIcon size={24} />
            </Pressable>
          </View>
        </View>
        {/* Centered Content */}
        <View className="flex-1 justify-center items-center px-8">
          <View className="mb-8">
            <IconImage source={require('@/assets/icons/ai-logo.svg')} className="w-16 h-16" />
          </View>
          <View className="flex-row items-center mb-2">
            <Text className="text-2xl mr-2">👋</Text>
            <Text className="font-geist-normal text-2xl text-surface text-[#525866]">Hi {userName}..</Text>
          </View>
          <Text className="font-geist-semibold text-2xl text-surface text-center mb-8 w-60 text-[#0A0D14]">Are you ready to train your AI ?</Text>
          <Pressable
            onPress={() => setShowGreeting(false)}
            className="bg-[#6F42C1] py-4 rounded-lg items-center w-full active:opacity-50"
            style={{ maxWidth: 340 }}
          >
            <Text className="font-geist-bold text-white text-base">Let's go</Text>
          </Pressable>
        </View>
        {/* RightSheet for greeting screen */}
        <RightSheet open={showExamSheet} onClose={() => setShowExamSheet(false)}>
          <View className="flex-1">
            {/* Scrollable Content */}
            <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
              {exams.map(exam => (
                <View key={exam.name} className="mb-1">
                  <Pressable
                    onPress={() => handleExamToggle(exam.name)}
                    className="flex-row items-center py-4"
                  >
                    <IconImage
                      source={require('@/assets/icons/arrow-drop-right-line.svg')}
                      className="w-8 h-8 mr-2"
                      style={{ transform: [{ rotate: expandedExam === exam.name ? '90deg' : '0deg' }] }}
                    />
                    <Text className="font-geist-medium text-base text-[#0A0D14]">
                      {exam.name}
                    </Text>
                  </Pressable>

                  {expandedExam === exam.name && (
                    <View className="pl-4 pb-2">
                      {exam.subjects.map((subject, index) => (
                        <Pressable
                          key={subject}
                          onPress={() => {
                            setShowExamSheet(false);
                            router.push('/dashboard/(tabs)')
                          }}
                          className={`py-3 px-4 rounded-lg mb-1 ${index === 0
                              ? 'bg-[#F1EDF9] border border-[#E8DDF5]'
                              : 'bg-transparent hover:bg-[#F8F9FA]'
                            }`}
                        >
                          <Text className={`text-base font-geist-medium ${index === 0 ? 'text-[#6F42C1]' : 'text-[#525866]'
                            }`}>
                            {subject}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>

            {/* Bottom Section */}
            <View className="border-t border-[#E2E4E9] mx-5">
              <Pressable
                onPress={() => {
                  setShowExamSheet(false);
                  router.push('/dashboard/(tabs)')
                }}
                className="flex-row items-center justify-between py-4 px-5 mb-8"
              >
                <Text className="text-base text-[#525866] font-geist-medium mt-2">
                  Exit AI Playground
                </Text>
                <IconImage
                  source={require('@/assets/icons/logout-circle-r-line.svg')}
                  className="w-6 h-6 ml-2"
                />
              </Pressable>
            </View>
          </View>
        </RightSheet>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View className="flex-row items-center justify-between px-4 pt-4 pb-2 border-b border-b-2 border-[#FFFFFF]">
          <View className="flex-row items-center">
            <IconImage source={require('@/assets/icons/ai-icon-nb.svg')} className="w-8 h-8 mr-2" />
            <Text className="font-geist-bold text-lg text-surface">My AI Tutor</Text>
          </View>
          <Pressable onPress={() => setShowExamSheet(true)} hitSlop={12}>
            <MenuIcon size={24} />
          </Pressable>
        </View>
        <ScrollView className="flex-1 px-4 py-8 bg-[#FAF8FF]" contentContainerStyle={{ paddingBottom: 24 }}>
          {chat.map((item, idx) => (
            <AiChatBubble
              key={idx}
              isAi={item.isAi}
              userInitials={item.isAi ? undefined : userInitials}
              message={item.message}
            />
          ))}
          {/* Option Buttons */}
          {step < chatFlow.length && chatFlow[step].options && (
            <View className="mt-2 items-end">
              {chatFlow[step].options.map(option => (
                <AiOptionButton
                  key={option}
                  label={option}
                  selected={selectedOption === option}
                  onPress={() => handleOption(option)}
                  className="self-end"
                />
              ))}
            </View>
          )}
        </ScrollView>
        {/* Input area */}
        <View className="flex-row items-center px-4 mb-2 w-full">
          {/* Hand Raise Icon */}
          <Pressable
            className={`w-14 h-14 rounded-full items-center justify-center mr-4 ${isHandRaised ? 'bg-[#FFB84C]' : 'bg-[#F8F9FA]'}`}
            onPress={() => {
              setIsHandRaised(v => !v)
              setIsRecording(false)
            }}
            accessibilityLabel="Raise Hand"
          >
            <IconImage
              source={require('@/assets/icons/hand.svg')}
              className={`w-10 h-10 ${isHandRaised ? '' : 'opacity-60'}`}
            />
          </Pressable>
          {/* Voice Icon */}
          <Pressable
            className={`w-14 h-14 rounded-full items-center justify-center mr-4 ${isRecording ? 'bg-[#6F42C1]' : 'bg-[#F8F9FA]'}`}
            onPress={() => {
              setIsRecording(v => !v)
              setIsHandRaised(false)
            }}
            accessibilityLabel="Voice"
          >
            <IconImage
              source={require('@/assets/icons/speaker.svg')}
              className={`w-10 h-10 ${isRecording ? 'tint-white' : 'opacity-60'}`}
            />
          </Pressable>
          {/* Spacer to push arrow right */}
          <View className="flex-1" />
          {/* See More Arrow Floating Button */}
          <Pressable
            className="w-14 h-14 rounded-full bg-[#F8F9FA] items-center justify-center border border-[#E2E4E9]"
            onPress={() => topicSheetRef.current?.present()}
            accessibilityLabel="See More Topics"
          >
            <IconImage source={require('@/assets/icons/arrow-drop-right-line.svg')} className="w-10 h-10" />
          </Pressable>
        </View>
        {/* Input area (only show if hand or speaker is active): */}
        {(isHandRaised || isRecording) && (
          <View className="flex-row items-end px-4 pb-4 relative">
            <View className="flex-1">
              <Text className="mb-2 font-geist-bold flex-row items-center">
                <IconImage source={require('@/assets/icons/ai-logo.svg')} className="w-5 h-5 mr-2" />
                Hi, Enter your question below
              </Text>
              <View className="flex-row items-center bg-white rounded-lg border border-soft-200 px-3 py-2">
                {/* Input or Recording UI */}
                {isRecording ? (
                  <View className="flex-1 flex-row items-center bg-[#F8F9FA] rounded-lg px-3 py-2">
                    <Pressable onPress={() => setIsRecording(false)} className="mr-2">
                      <Text className="text-2xl text-[#868C98]">×</Text>
                    </Pressable>
                    <IconImage source={require('@/assets/icons/voice-wave.svg')} className="w-6 h-6 mr-2" />
                    <Pressable onPress={() => setIsRecording(false)} className="ml-auto bg-[#6F42C1] p-2 rounded-lg">
                      <IconImage source={require('@/assets/icons/arrow-drop-right-line.svg')} className="w-5 h-5" />
                    </Pressable>
                  </View>
                ) : (
                  <TextInput
                    className="flex-1 text-base"
                    placeholder="How do we recognize algebraic expressions?"
                    value={input}
                    onChangeText={setInput}
                    placeholderTextColor="#868C98]"
                    editable={!isRecording}
                    autoFocus={isHandRaised}
                  />
                )}
                {/* Mic Icon inside input */}
                <Pressable
                  className={`ml-2 ${isRecording ? 'bg-[#6F42C1] rounded-full' : ''}`}
                  onPress={() => {
                    setIsRecording(v => !v)
                    setIsHandRaised(false)
                  }}
                  accessibilityLabel="Record Voice"
                >
                  <IconImage
                    source={require('@/assets/icons/mic.svg')}
                    className={`w-6 h-6 ${isRecording ? 'tint-white' : 'opacity-60'}`}
                  />
                </Pressable>
                {/* Send Button */}
                <Pressable
                  className={`ml-2 bg-[#6F42C1] p-2 rounded-lg ${input.trim() ? '' : 'opacity-50'}`}
                  onPress={() => {
                    if (!input.trim()) return
                    setChat(prev => [...prev, { isAi: false, message: input.trim() }])
                    setInput('')
                    setIsHandRaised(false)
                  }}
                  accessibilityLabel="Send"
                >
                  <IconImage source={require('@/assets/icons/arrow-drop-right-line.svg')} className="w-5 h-5" />
                </Pressable>
              </View>
            </View>
          </View>
        )}
        {/* Topic Selector BottomSheet - always rendered, controlled by ref */}
        <BottomSheet
          ref={topicSheetRef}
          snapPoints={['80%']}
          backdropPress={() => topicSheetRef.current?.dismiss()}
        >
          <View className="px-5 pt-6 pb-2">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="font-geist-bold text-lg text-surface">Select a Topic</Text>
            </View>
            <TextInput
              className="bg-[#F1EDF9] rounded-lg px-4 py-3 mb-4 text-base"
              placeholder="Search here"
              value={topicSearch}
              onChangeText={setTopicSearch}
              placeholderTextColor="#868C98"
            />
            <ScrollView className="max-h-[60vh]" contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {topics.filter(t => t.toLowerCase().includes(topicSearch.toLowerCase())).map(topic => (
                <Pressable
                  key={topic}
                  onPress={() => handleTopicPick(topic)}
                  className={`px-4 py-2 rounded-full border mb-2 mr-2 ${selectedTopic === topic ? 'border-[#6F42C1] bg-[#F1EDF9]' : 'border-soft-200 bg-white'}`}
                  style={{ minWidth: 120 }}
                >
                  <Text className={`text-base font-geist-medium ${selectedTopic === topic ? 'text-[#6F42C1]' : 'text-surface'}`}>{topic}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </BottomSheet>
      </KeyboardAvoidingView>
      {/* RightSheet for main chat screen */}
      <RightSheet open={showExamSheet} onClose={() => setShowExamSheet(false)}>
          <View className="flex-1">
            {/* Scrollable Content */}
            <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
              {exams.map(exam => (
                <View key={exam.name} className="mb-1">
                  <Pressable
                    onPress={() => handleExamToggle(exam.name)}
                    className="flex-row items-center py-4"
                  >
                    <IconImage
                      source={require('@/assets/icons/arrow-drop-right-line.svg')}
                      className="w-8 h-8 mr-2"
                      style={{ transform: [{ rotate: expandedExam === exam.name ? '90deg' : '0deg' }] }}
                    />
                    <Text className="font-geist-medium text-base text-[#0A0D14]">
                      {exam.name}
                    </Text>
                  </Pressable>

                  {expandedExam === exam.name && (
                    <View className="pl-4 pb-2">
                      {exam.subjects.map((subject, index) => (
                        <Pressable
                          key={subject}
                          onPress={() => {
                            setShowExamSheet(false);
                            router.push('/dashboard/(tabs)')
                          }}
                          className={`py-3 px-4 rounded-lg mb-1 ${index === 0
                              ? 'bg-[#F1EDF9] border border-[#E8DDF5]'
                              : 'bg-transparent hover:bg-[#F8F9FA]'
                            }`}
                        >
                          <Text className={`text-base font-geist-medium ${index === 0 ? 'text-[#6F42C1]' : 'text-[#525866]'
                            }`}>
                            {subject}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>

            {/* Bottom Section */}
            <View className="border-t border-[#E2E4E9] mx-5">
              <Pressable
                onPress={() => {
                  setShowExamSheet(false);
                  router.push('/dashboard/(tabs)')
                }}
                className="flex-row items-center justify-between py-4 px-5 mb-8"
              >
                <Text className="text-base text-[#525866] font-geist-medium mt-2">
                  Exit AI Playground
                </Text>
                <IconImage
                  source={require('@/assets/icons/logout-circle-r-line.svg')}
                  className="w-6 h-6 ml-2"
                />
              </Pressable>
            </View>
          </View>
        </RightSheet>
    </SafeAreaView>
  )
}

export default AiTutorScreen