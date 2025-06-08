import { create } from 'zustand'

type AuthStore = {
	exam_id: string
	bundle_id: string
	amount: number
	max_subject: number
	subjects: string[]
	temp_token: string

	setData: (data: Partial<AuthStore>) => void
	reset: () => void
}

const initialState = {
	temp_token: '',
	exam_id: '',
	bundle_id: '',
	amount: 0,
	max_subject: 0,
	subjects: [],
}

const useAuthStore = create<AuthStore>((set, get) => ({
	...initialState,
	setData: (data: Partial<AuthStore>) => {
		set({
			...get(),
			...data,
		})
	},
	reset: () => set(initialState),
}))

const useSetAuthStore = () => useAuthStore(state => state.setData)
const useResetAuthStore = () => useAuthStore(state => state.reset)

export { useAuthStore, useResetAuthStore, useSetAuthStore }

