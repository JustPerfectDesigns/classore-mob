import { endpoints } from '@/services/endpoints'
import { updateModuleProgressMutation } from '@/services/queries/student'
import type { ChapterModuleProps, ChapterResp } from '@/services/queries/types'
import { queryClient } from '@/services/query-wrapper'
import { mmkvStore } from '@/utils/storage'
import { create } from 'zustand'
import {
	type StateStorage,
	createJSONStorage,
	persist,
} from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { useShallow } from 'zustand/shallow'

// Types
type CourseState = {
	courseId: string
	chapterId: string
	moduleId: string
	chapters: ChapterResp[]
}

type CourseActions = {
	// State setters
	setCourseId: (courseId: string) => void
	setChapters: (chapters: ChapterResp[]) => void
	setCurrentChapterId: (chapterId: string) => void
	setCurrentModuleId: (moduleId: string) => void

	// Navigation actions
	onNext: () => void
	onPrevious: () => void

	// Progress update
	updateProgress: (
		chapterId: string,
		moduleId: string,
		onProgressUpdate?: (chapterId: string, moduleId: string) => Promise<void>
	) => void

	// Initialize
	initialize: (params: {
		courseId: string
		chapterId: string
		moduleId: string
		chapters: ChapterResp[]
	}) => void
}

type CourseSelectors = {
	// Chapter getters
	getCurrentChapter: () => ChapterResp | null
	getCurrentChapterIndex: () => number
	getValidChapters: () => ChapterResp[]
	getCurrentChapterProgress: () => number

	// Module getters
	getModuleList: () => ChapterModuleProps[]
	getCurrentModule: () => ChapterModuleProps | null
	getCurrentModuleIndex: () => number
	getCurrentModuleProgress: () => number

	// Navigation helpers
	getHasNextChapter: () => boolean
	getHasPreviousChapter: () => boolean
	getHasNextModule: () => boolean
	getHasPreviousModule: () => boolean
	getNextChapterId: () => string
	getPreviousChapterId: () => string
	getNextModuleId: () => string
	getPreviousModuleId: () => string
	getNextModule: () => ChapterModuleProps | null
	getPreviousModule: () => ChapterModuleProps | null

	// Progress indicators
	getCourseProgress: () => number
	getCanProceed: () => boolean
	getIsQuizPassed: () => boolean
}

type CourseStore = CourseState & CourseActions & CourseSelectors

// Helper functions
const calculateCourseProgress = (chapters: ChapterResp[]): number => {
	if (!chapters.length) return 0
	const cumulativeProgress = chapters.reduce((acc, chapter) => {
		const chapterProgress = chapter.modules.reduce((moduleAcc, module) => {
			return moduleAcc + (module.progress || 0)
		}, 0)
		return acc + chapterProgress
	}, 0)
	const totalModules = chapters.reduce((acc, chapter) => {
		return acc + chapter.modules.length
	}, 0)
	const overallProgress = (cumulativeProgress / (totalModules * 100)) * 100
	return Math.min(Math.round(overallProgress), 100)
}

const calculateChapterProgress = (chapter: ChapterResp | null): number => {
	if (!chapter?.modules?.length) return 0
	let totalProgress = 0
	const moduleCount = chapter.modules.length
	for (let i = 0; i < moduleCount; i++) {
		totalProgress += chapter.modules[i].progress || 0
		if (totalProgress >= moduleCount * 100) {
			return 100
		}
	}
	return Math.round(totalProgress / moduleCount)
}

const zustandStorage: StateStorage = {
	setItem: (name, value) => {
		return mmkvStore.set(name, value)
	},
	getItem: name => {
		const value = mmkvStore.getString(name)
		return value ?? null
	},
	removeItem: name => {
		return mmkvStore.delete(name)
	},
}

// Function to create a store with a dynamic name
export const createCourseStore = (courseId: string) => {
	return create<CourseStore>()(
		persist(
			immer((set, get) => ({
				// Initial state
				courseId: '',
				chapterId: '',
				moduleId: '',
				chapters: [],

				// Actions
				setCourseId: courseId => {
					set(state => {
						state.courseId = courseId
					})
				},

				setChapters: chapters => {
					set(state => {
						state.chapters = chapters
					})
				},

				setCurrentChapterId: chapterId => {
					const state = get()
					if (chapterId === state.chapterId) return

					const chapter = state
						.getValidChapters()
						.find(ch => ch.id === chapterId)
					if (chapter) {
						set(state => {
							state.chapterId = chapterId
						})

						const firstModule = chapter.modules.find(
							module => module.sequence === 1
						)
						const moduleId = firstModule?.id || ''
						if (moduleId) {
							set(state => {
								state.moduleId = moduleId
							})
							state.updateProgress(chapterId, moduleId)
						}
					}
				},

				setCurrentModuleId: moduleId => {
					const state = get()
					if (moduleId === state.moduleId) return

					const currentChapter = state.getCurrentChapter()
					if (currentChapter?.modules.some(m => m.id === moduleId)) {
						set(state => {
							state.moduleId = moduleId
						})
						state.updateProgress(state.chapterId, moduleId)
					}
				},

				updateProgress: (chapterId, moduleId, onProgressUpdate) => {
					const state = get()

					// Update server-side progress
					updateModuleProgressMutation({
						course_id: state.courseId,
						current_progress: 0,
						...(chapterId && { current_chapter_id: chapterId }),
						...(moduleId && { current_module_id: moduleId }),
					})
						.then(() => {
							queryClient.invalidateQueries({
								queryKey: [endpoints.student.get_single_course],
							})
							queryClient.invalidateQueries({
								queryKey: [endpoints.student.get_chapter],
							})
							if (onProgressUpdate) {
								onProgressUpdate(chapterId, moduleId).catch(error => {
									console.error('Error updating progress:', error)
								})
							}
						})
						.catch(error => {
							console.error('Error updating module progress:', error)
						})
				},

				onNext: () => {
					const state = get()
					const currentChapter = state.getCurrentChapter()
					if (!currentChapter) return

					if (state.getHasNextModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						const nextModule = moduleList[currentModuleIndex + 1]

						set(state => {
							state.moduleId = nextModule?.id
						})
						state.updateProgress(state.chapterId, nextModule?.id)
					} else if (state.getHasNextChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						const nextChapter = validChapters[currentChapterIndex + 1]
						const firstModuleId = nextChapter?.modules[0]?.id || ''

						set(state => {
							state.chapterId = nextChapter.id
							state.moduleId = firstModuleId
						})
						state.updateProgress(nextChapter.id, firstModuleId)
					}
				},

				onPrevious: () => {
					const state = get()
					const currentChapter = state.getCurrentChapter()
					if (!currentChapter) return

					if (state.getHasPreviousModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						const prevModule = moduleList[currentModuleIndex - 1]

						set(state => {
							state.moduleId = prevModule?.id
						})
						state.updateProgress(state.chapterId, prevModule?.id)
					} else if (state.getHasPreviousChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						const prevChapter = validChapters[currentChapterIndex - 1]
						const lastModuleIndex = prevChapter?.modules?.length - 1
						const lastModuleId = prevChapter?.modules[lastModuleIndex]?.id || ''

						set(state => {
							state.chapterId = prevChapter.id
							state.moduleId = lastModuleId
						})
						state.updateProgress(prevChapter.id, lastModuleId)
					}
				},

				initialize: ({ courseId, chapterId, moduleId, chapters }) => {
					const validChapters = Array.isArray(chapters) ? chapters : []

					// Find initial chapter
					const initialChapterId = (() => {
						// Try to use stored value from persistence layer first
						const storedChapterId = get().chapterId
						if (
							storedChapterId &&
							validChapters.some(ch => ch.id === storedChapterId)
						) {
							return storedChapterId
						}
						// Fall back to first chapter or provided chapter
						return validChapters[0]?.id || chapterId || ''
					})()

					const initialChapter =
						validChapters.find(ch => ch.id === initialChapterId) ||
						validChapters[0] ||
						null
					const initialModules = initialChapter?.modules || []

					// Find initial module
					const initialModuleId = (() => {
						// Try to use stored value from persistence layer first
						const storedModuleId = get().moduleId
						if (
							storedModuleId &&
							initialModules.some(m => m.id === storedModuleId)
						) {
							return storedModuleId
						}
						// Fall back to first module or provided module
						return initialModules[0]?.id || moduleId || ''
					})()

					set(state => {
						state.courseId = courseId
						state.chapterId = initialChapterId
						state.moduleId = initialModuleId
						state.chapters = validChapters
					})
				},

				// Selectors
				getValidChapters: () => {
					return Array.isArray(get().chapters) ? get().chapters : []
				},

				getCurrentChapterIndex: () => {
					const state = get()
					return state
						.getValidChapters()
						.findIndex(chapter => chapter.id === state.chapterId)
				},

				getCurrentChapter: () => {
					const state = get()
					const currentChapterIndex = state.getCurrentChapterIndex()
					return state.getValidChapters()[currentChapterIndex] || null
				},

				getModuleList: () => {
					const currentChapter = get().getCurrentChapter()
					return currentChapter?.modules || []
				},

				getCurrentModuleIndex: () => {
					const state = get()
					return state
						.getModuleList()
						.findIndex(module => module.id === state.moduleId)
				},

				getCurrentModule: () => {
					const state = get()
					const moduleList = state.getModuleList()
					const currentModuleIndex = state.getCurrentModuleIndex()
					return moduleList[currentModuleIndex] || null
				},

				getHasNextChapter: () => {
					const state = get()
					const currentChapterIndex = state.getCurrentChapterIndex()
					const validChapters = state.getValidChapters()
					return (
						currentChapterIndex !== -1 &&
						currentChapterIndex < validChapters.length - 1
					)
				},

				getHasPreviousChapter: () => {
					return get().getCurrentChapterIndex() > 0
				},

				getHasNextModule: () => {
					const state = get()
					const currentModuleIndex = state.getCurrentModuleIndex()
					const moduleList = state.getModuleList()
					return (
						currentModuleIndex !== -1 &&
						currentModuleIndex < moduleList.length - 1
					)
				},

				getHasPreviousModule: () => {
					return get().getCurrentModuleIndex() > 0
				},

				getNextChapterId: () => {
					const state = get()
					if (state.getHasNextChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						return validChapters[currentChapterIndex + 1].id
					}
					return ''
				},

				getPreviousChapterId: () => {
					const state = get()
					if (state.getHasPreviousChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						return validChapters[currentChapterIndex - 1].id
					}
					return ''
				},

				getNextModuleId: () => {
					const state = get()
					if (state.getHasNextModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						return moduleList[currentModuleIndex + 1].id
					} else if (state.getHasNextChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						return validChapters[currentChapterIndex + 1]?.modules[0]?.id || ''
					}
					return ''
				},

				getPreviousModuleId: () => {
					const state = get()
					if (state.getHasPreviousModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						return moduleList[currentModuleIndex - 1].id
					} else if (state.getHasPreviousChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						const prevChapter = validChapters[currentChapterIndex - 1]
						const lastModuleIndex = prevChapter?.modules?.length - 1
						return prevChapter?.modules[lastModuleIndex]?.id || ''
					}
					return ''
				},

				getNextModule: () => {
					const state = get()
					if (state.getHasNextModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						return moduleList[currentModuleIndex + 1]
					} else if (state.getHasNextChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						return validChapters[currentChapterIndex + 1]?.modules[0] || null
					}
					return null
				},

				getPreviousModule: () => {
					const state = get()
					if (state.getHasPreviousModule()) {
						const moduleList = state.getModuleList()
						const currentModuleIndex = state.getCurrentModuleIndex()
						return moduleList[currentModuleIndex - 1]
					} else if (state.getHasPreviousChapter()) {
						const validChapters = state.getValidChapters()
						const currentChapterIndex = state.getCurrentChapterIndex()
						const prevChapter = validChapters[currentChapterIndex - 1]
						const lastModuleIndex = prevChapter?.modules?.length - 1
						return prevChapter?.modules[lastModuleIndex] || null
					}
					return null
				},

				getCurrentChapterProgress: () => {
					const currentChapter = get().getCurrentChapter()
					return calculateChapterProgress(currentChapter)
				},

				getCurrentModuleProgress: () => {
					const currentModule = get().getCurrentModule()
					if (!currentModule) return 0
					return currentModule?.progress || 0
				},

				getCourseProgress: () => {
					const validChapters = get().getValidChapters()
					return calculateCourseProgress(validChapters)
				},

				getCanProceed: () => {
					const currentModule = get().getCurrentModule()
					if (!currentModule) return false
					return (
						Boolean(
							currentModule?.is_completed ||
								(currentModule?.progress || 0) >= 50
						) && Boolean(currentModule?.is_passed)
					)
				},

				getIsQuizPassed: () => {
					const currentModule = get().getCurrentModule()
					if (!currentModule) return false
					return currentModule?.is_passed || false
				},
			})),
			{
				name: `course-storage-${courseId}`,
				partialize: state => ({
					courseId: state.courseId,
					chapterId: state.chapterId,
					moduleId: state.moduleId,
				}),
				storage: createJSONStorage(() => zustandStorage),
			}
		)
	)
}

// Store instances cache
const storeCache = new Map<string, ReturnType<typeof createCourseStore>>()

// Hook to get or create a course store instance
export const useCourseStore = (courseId: string) => {
	if (!storeCache.has(courseId)) {
		storeCache.set(courseId, createCourseStore(courseId))
	}
	return storeCache.get(courseId)!
}

// Custom hooks for optimized selectors (to prevent unnecessary re-renders)

// For getting basic course information (minimal props)
export const useCourseInfo = ({ courseId }: { courseId: string }) => {
	const store = useCourseStore(courseId)
	return store(
		useShallow(state => ({
			courseId: state.courseId,
			chapterId: state.chapterId,
			moduleId: state.moduleId,
			setCourseId: state.setCourseId,
			initialize: state.initialize,
		}))
	)
}

// For navigation controls
export const useCourseNavigation = ({ courseId }: { courseId: string }) => {
	const store = useCourseStore(courseId)
	return store(
		useShallow(state => ({
			onNext: state.onNext,
			onPrevious: state.onPrevious,
			hasNextModule: state.getHasNextModule(),
			hasPreviousModule: state.getHasPreviousModule(),
			hasNextChapter: state.getHasNextChapter(),
			hasPreviousChapter: state.getHasPreviousChapter(),
			nextModuleId: state.getNextModuleId(),
			previousModuleId: state.getPreviousModuleId(),
			nextChapterId: state.getNextChapterId(),
			previousChapterId: state.getPreviousChapterId(),
			canProceed: state.getCanProceed(),
			setCurrentChapterId: state.setCurrentChapterId,
			setCurrentModuleId: state.setCurrentModuleId,
		}))
	)
}

// For chapter list and current chapter
export const useChapterData = ({ courseId }: { courseId: string }) => {
	const store = useCourseStore(courseId)
	return store(
		useShallow(state => ({
			chapterList: state.getValidChapters(),
			currentChapter: state.getCurrentChapter(),
			currentChapterProgress: state.getCurrentChapterProgress(),
			currentChapterId: state.chapterId,
			setCurrentChapterId: state.setCurrentChapterId,
		}))
	)
}

// For module list and current module
export const useModuleData = ({ courseId }: { courseId: string }) => {
	const store = useCourseStore(courseId)
	return store(
		useShallow(state => ({
			moduleList: state.getModuleList(),
			currentModule: state.getCurrentModule(),
			currentModuleProgress: state.getCurrentModuleProgress(),
			currentModuleId: state.moduleId,
			isQuizPassed: state.getIsQuizPassed(),
			setCurrentModuleId: state.setCurrentModuleId,
		}))
	)
}

// For progress indicators
export const useCourseProgress = ({ courseId }: { courseId: string }) => {
	const store = useCourseStore(courseId)
	return store(
		useShallow(state => ({
			courseProgress: state.getCourseProgress(),
			chapterProgress: state.getCurrentChapterProgress(),
			moduleProgress: state.getCurrentModuleProgress(),
		}))
	)
}
