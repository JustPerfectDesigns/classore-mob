import { mmkvStore } from '@/utils/storage'
import { create } from 'zustand'
import {
	type StateStorage,
	createJSONStorage,
	persist,
} from 'zustand/middleware'

const videoStore: StateStorage = {
	getItem: async (key: string) => {
		return mmkvStore.getString(key) || null
	},
	setItem: async (key: string, value: string) => {
		return mmkvStore.set(key, value)
	},
	removeItem: async (key: string) => {
		return mmkvStore.delete(key)
	},
}

type VideoStore = {
	repeat: boolean
	autoPlay: boolean
	setRepeat: (enabled: boolean) => void
	setAutoPlay: (enabled: boolean) => void
	reset: () => void
}

const initialState = {
	repeat: false,
	autoPlay: false,
}

export const useVideoStore = create(
	persist<VideoStore>(
		(set, get, api) => ({
			...initialState,
			setRepeat: (enabled: boolean) => set({ repeat: enabled }),
			setAutoPlay: (enabled: boolean) => set({ autoPlay: enabled }),
			reset: () => set(initialState),
		}),
		{
			name: 'classore-video-store',
			storage: createJSONStorage(() => videoStore),

		}
	)
)

// ACTIONS
export const useRepeat = () => useVideoStore(state => state.repeat)
export const useAutoPlay = () => useVideoStore(state => state.autoPlay)
export const useSetRepeat = () => useVideoStore(state => state.setRepeat)
export const useSetAutoPlay = () => useVideoStore(state => state.setAutoPlay)
