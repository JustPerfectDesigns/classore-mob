import { create } from 'zustand'

// NOTES:
//  - only allow three attempts per day
//  - if attempts > 3, disable start quiz button
//  - if timeLeft < 0, submit the quiz automatically

export const MAX_ATTEMPTS = 3

type Question = {
	question: string
	option: string
}

type QuizState = {
	currentQuestion: number
	attempts: number
	answers: Question[]
	skipped: Array<number>
	timeLeft: number
	totalQuestions: number
	quizStarted: boolean
	quizCompleted: boolean
}

type QuizActions = {
	setCurrentQuestion: (question: number) => void
	setAttempts: (attempts: number) => void
	setAnswers: (answers: Question[]) => void
	setSkipped: (skipped: Array<number>) => void
	setTimeLeft: (timeLeft: number) => void
	setTotalQuestions: (totalQuestions: number) => void
	setQuizStarted: (quizStarted: boolean) => void
	setQuizCompleted: (quizCompleted: boolean) => void

	nextQuestion: () => void
	previousQuestion: () => {}
	reset: () => void
}

const initialState = {
	currentQuestion: 0,
	attempts: 0,
	answers: [],
	skipped: [],
	timeLeft: 0,
	totalQuestions: 0,
	quizStarted: false,
	quizCompleted: false,
}

export const useQuizStore = create<QuizState>((set, get) => ({
	...initialState,
}))
