import { create } from 'zustand'

interface ModalStore {
	isModalOpen: boolean
	setIsModalOpen: (isOpen: boolean) => void
	reset: () => void
	updateFromBottomSheet: (sheetRef: any) => void
}

export const useModalStore = create<ModalStore>()(set => ({
	isModalOpen: false,
	setIsModalOpen: (isOpen: boolean) => set({ isModalOpen: isOpen }),
	reset: () => set({ isModalOpen: false }),
	updateFromBottomSheet: sheetRef => {
		const isSheetOpen = sheetRef?.current?.getSnapPointIndex() > 0
		set({ isModalOpen: isSheetOpen })
	},
}))

// Actions
export const useIsModalOpen = () => useModalStore(state => state.isModalOpen)
export const useSetIsModalOpen = () => useModalStore(state => state.setIsModalOpen)
export const useUpdateFromBottomSheet = () => useModalStore(state => state.updateFromBottomSheet)
