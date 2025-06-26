import * as ScreenOrientation from 'expo-screen-orientation'

export const IS_DEV = process.env.APP_VARIANT === 'development' || __DEV__
export const IS_PREVIEW = process.env.APP_VARIANT === 'preview'
export const IS_PRODUCTION = process.env.APP_VARIANT === 'production'

export const IS_PORTRAIT =
	ScreenOrientation.Orientation.PORTRAIT_DOWN ||
	ScreenOrientation.Orientation.PORTRAIT_UP
export const IS_LANDSCAPE =
	ScreenOrientation.Orientation.LANDSCAPE_LEFT ||
	ScreenOrientation.Orientation.LANDSCAPE_RIGHT

export const SNAP_POINT = ['40%']

export const PLAYBACK_SPEEDS = [
	{ value: '0.5', label: '0.5x (Slow)' },
	{ value: '0.75', label: '0.75x' },
	{ value: '1.0', label: '1.0x (Normal)' },
	{ value: '1.25', label: '1.25x' },
	{ value: '1.5', label: '1.5x' },
	{ value: '1.75', label: '1.75x' },
	{ value: '2.0', label: '2.0x (Fast)' },
]

export const PLACEHOLDER_DATA = [1, 2, 3]

export const PAGINATION_PARAMS = {
	page: 1,
	limit: 15,
} as const

export const EXAM_CARD_HEIGHT = 295
export const COURSE_CARD_HEIGHT = 80
export const EMPTY_ARRAY = []


export const BUNDLE_STATUS = {
	ONGOING: 'ONGOING',
	EXPIRED: 'EXPIRED',
	ENDED: 'ENDED',
} as const

export const QUESTION_TYPE = {
	SINGLE_CHOICE: 'SINGLE_CHOICE',
	MULTIPLE_CHOICE: 'MULTICHOICE',
	SHORT_ANSWER: 'SHORT_ANSWER',
	ESSAY: 'ESSAY',
	YES_OR_NO: 'YES_OR_NO',
	FILL_IN_THE_GAP: 'FILL_IN_THE_GAP',
} as const


export const AppNotificationCategory = {
	GENERAL: 'GENERAL',
	CHAT: 'CHAT',
	COURSE: 'COURSE',
	QUIZ: 'QUIZ',
	SUBSCRIPTION: 'SUBSCRIPTION',
	EXAM: 'EXAM',
	EXAM_BUNDLE: 'EXAM_BUNDLE',
	STUDY_PACK: 'STUDY_PACK',
	STUDY_PLAN: 'STUDY_PLAN',
	STUDY_PLAN_RENEWAL: 'STUDY_PLAN_RENEWAL',
	STUDY_PLAN_EXPIRATION: 'STUDY_PLAN_EXPIRATION',
	STUDY_PLAN_CANCELLATION: 'STUDY_PLAN_CANCELLATION',
	STUDY_PLAN_COMPLETION: 'STUDY_PLAN_COMPLETION',
} as const