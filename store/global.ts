import { mmkvStore } from '@/utils/storage'
import { create } from 'zustand'
import { type StateStorage, createJSONStorage, persist } from 'zustand/middleware'

const authStore: StateStorage = {
	getItem: async (key: string) => {
		return mmkvStore.getString(key) ?? null
	},
	setItem: async (key: string, value: string) => {
		return mmkvStore.set(key, value)
	},
	removeItem: async (key: string) => {
		return mmkvStore.delete(key)
	},
}

type AuthStore = {
	token: string | null
	hasHydrated: boolean
	setToken: (token: string | null) => void
	setHasHydrated: (state: boolean) => void
	reset: () => void
}

const initialState = {
	token: null,
	hasHydrated: false,
}

export const useGlobalStore = create(
	persist<AuthStore>(
		(set, get, api) => ({
			...initialState,
			setToken: (token: string | null) => set({ token }),
			setHasHydrated: state => set({ hasHydrated: state }),
			reset: () => set(initialState),
		}),
		{
			name: 'classore-auth-store',
			storage: createJSONStorage(() => authStore),
			onRehydrateStorage: () => state => {
				state?.setHasHydrated(true)
			},
		}
	)
)

// ACTIONS
export const useToken = () => useGlobalStore(state => state.token)
export const useHasStoreHydrated = () => useGlobalStore(state => state.hasHydrated)
export const useSetToken = () => useGlobalStore(state => state.setToken)
