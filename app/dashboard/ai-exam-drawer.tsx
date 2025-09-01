import { BackBtn } from '@/components/back-btn'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

type Exam = {
  name: string
  subjects: string[]
}

const exams: Exam[] = [
  { name: 'JAMB', subjects: ['Mathematics', 'English', 'Chemistry', 'Physics'] },
  { name: 'TOEFL', subjects: ['Reading', 'Writing', 'Speaking', 'Listening'] },
  { name: 'GRE', subjects: ['Quantitative', 'Verbal', 'Analytical Writing'] },
]

function RefreshIcon({ size = 18 }: { size?: number }) {
  // Simple circular arrow icon
  return (
    <Text style={{ fontSize: size, color: '#6F42C1' }}>↻</Text>
  )
}

const AiExamDrawerScreen = () => {
  const router = useRouter()
  const [selectedExam, setSelectedExam] = React.useState('JAMB')
  const [selectedSubject, setSelectedSubject] = React.useState('Mathematics')
  const [expanded, setExpanded] = React.useState<string | null>('JAMB')

  React.useEffect(() => {
    if (selectedExam) setExpanded(selectedExam)
  }, [selectedExam])

  const handleSelectSubject = (exam: string, subject: string) => {
    setSelectedExam(exam)
    setSelectedSubject(subject)
    router.back()
  }

  const handleExit = () => {
    // Navigate back to main dashboard
    router.push('/dashboard/(tabs)')
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-5 pt-4" style={{ minWidth: 320 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <BackBtn />
          <Text className="font-geist-bold text-lg text-surface">My Exams</Text>
          <View style={{ width: 60 }} /> {/* Spacer for centering */}
        </View>

        {/* Exams List */}
        <ScrollView className="flex-1 mb-4">
          {exams.map(exam => (
            <View key={exam.name} className="mb-2">
              <Pressable
                onPress={() => setExpanded(expanded === exam.name ? null : exam.name)}
                className="flex-row items-center py-2"
              >
                <Text className={`font-geist-medium text-base ${expanded === exam.name ? 'text-[#6F42C1]' : 'text-surface'}`}>
                  {exam.name}
                </Text>
                <Text className="ml-2 text-lg">{expanded === exam.name ? '▼' : '▶'}</Text>
              </Pressable>
              {expanded === exam.name && (
                <View className="pl-4 mt-1">
                  {exam.subjects.map(subject => (
                    <Pressable
                      key={subject}
                      onPress={() => handleSelectSubject(exam.name, subject)}
                      className={`py-2 px-3 rounded-lg mb-1 ${
                        selectedExam === exam.name && selectedSubject === subject
                          ? 'bg-[#F1EDF9]' : 'bg-white'
                      }`}
                    >
                      <Text className={`text-base ${selectedExam === exam.name && selectedSubject === subject ? 'text-[#6F42C1]' : 'text-surface'}`}>
                        {subject}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          ))}
        </ScrollView>

        {/* Exit Button */}
        <Pressable
          onPress={handleExit}
          className="flex-row items-center justify-between py-3 border-t border-soft-200 mt-2"
        >
          <Text className="text-base text-surface">Exit AI Playground</Text>
          <RefreshIcon size={18} />
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

export default AiExamDrawerScreen 