import { BackBtn } from '@/components/back-btn'
import { useRouter } from 'expo-router'
import * as React from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const topics = [
  'Algebra',
  'Arithmetic',
  'Calculus',
  'Fractions, Decimals & Percentages',
  'Geometry',
  'Graphs & Functions',
  'Linear & Quadratic Equations',
  'Matrices',
  'Mensuration (Area, Volume)',
  'Number Bases',
  'Probability',
  'Ratio & Proportion',
  'Sequences and Series',
  'Sets',
  'Simultaneous Equations',
  'Statistics',
  'Trigonometry',
  'Vectors'
]

const AiTopicSelectorScreen = () => {
  const router = useRouter()
  const [selectedTopic, setSelectedTopic] = React.useState('')
  const [searchValue, setSearchValue] = React.useState('')

  const filteredTopics = topics.filter(t =>
    t.toLowerCase().includes((searchValue || '').toLowerCase())
  )

  const handleSelectTopic = (topic: string) => {
    setSelectedTopic(topic)
    // Navigate back to chat or wherever appropriate
    router.back()
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-5 pt-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <BackBtn />
          <Text className="font-geist-bold text-lg text-surface">Select a Topic</Text>
          <View style={{ width: 60 }} /> {/* Spacer for centering */}
        </View>

        {/* Search Input */}
        <TextInput
          className="bg-[#F1EDF9] rounded-lg px-4 py-3 mb-4 text-base"
          placeholder="Search here"
          value={searchValue}
          onChangeText={setSearchValue}
          placeholderTextColor="#868C98"
        />

        {/* Topics List */}
        <ScrollView className="flex-1" contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {filteredTopics.map(topic => (
            <Pressable
              key={topic}
              onPress={() => handleSelectTopic(topic)}
              className={`px-4 py-2 rounded-full border mb-2 mr-2 ${
                selectedTopic === topic
                  ? 'border-[#6F42C1] bg-[#F1EDF9]' // selected
                  : 'border-soft-200 bg-white'
              }`}
              style={{ minWidth: 120 }}
            >
              <Text className={`text-base font-geist-medium ${selectedTopic === topic ? 'text-[#6F42C1]' : 'text-surface'}`}>
                {topic}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  )
}

export default AiTopicSelectorScreen 