import { MMKV } from 'react-native-mmkv'

export const mmkvStore = new MMKV()

export const storage = {
	get: <T>({ key }: { key: string }): T | null => {
		let almostThere: string | undefined | null = null

		try {
			almostThere = mmkvStore.getString(key)
			return JSON.parse(almostThere ?? '') as T
		} catch {
			return (almostThere as T) ?? null
		}
	},
	getString: ({ key }: { key: string }) => {
		return mmkvStore.getString(key)
	},
	save: <T>({ key, value }: { key: string; value: T }) => {
		try {
			mmkvStore.set(key, JSON.stringify(value))
			return true
		} catch {
			return false
		}
	},
	saveString: ({ key, value }: { key: string; value: string }) => {
		try {
			mmkvStore.set(key, value)
			return true
		} catch {
			return false
		}
	},
	remove: ({ key }: { key: string }) => {
		mmkvStore.delete(key)
	},
	clear: () => {
		mmkvStore.clearAll()
	},
	has: ({ key }: { key: string }) => {
		return mmkvStore.contains(key)
	},
	getAllKeys: () => {
		return mmkvStore.getAllKeys()
	},
}

