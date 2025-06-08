import { useGlobalStore } from '@/store/global'
import { isOnline } from '@/utils/network'
import { storage } from '@/utils/storage'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import * as SecureStore from 'expo-secure-store'
import ky, { type HTTPError } from 'ky'
import { queryClient } from './query-wrapper'

type ApiResponse<T> = {
	status: boolean
	message: string
	data: T
}

const API_PARAMS = {
	page: 1,
	limit: 15,
}

const api = ky.create({
	prefixUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
	headers: {
		Accept: 'application/json',
		'Content-Type': 'application/json',
	},
	hooks: {
		beforeRequest: [
			async (request, options) => {
				// FIX ME: calls this every time it makes a request. should only be called once
				const online = await isOnline()
				if (!online) {
					// toast.error('No internet connection!', {
					// 	description: 'Please check your internet connection',
					// 	duration: 8000,
					// })
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)

					return
				}

				const access_token = useGlobalStore.getState().token

				if (access_token) {
					// const now = new Date().getTime()
					// const decoded_token = jwtDecode(access_token)

					// // @ts-expect-error
					// if (decoded_token.exp * 1000 < now) {
					// 	useAuthStore.setState({ token: null })
					// 	router.navigate('/auth/login')
					// }

					request.headers.set('Authorization', `Bearer ${access_token}`)
					return request
				}

				return request
			},
		],
		beforeError: [
			async error => {
				if (error.response?.status === 401 || error.response?.status === 403) {
					await SecureStore.deleteItemAsync('classore-session')
					useGlobalStore.setState({ token: null })
					queryClient.cancelQueries()
					queryClient.clear()
					const keys = storage.getAllKeys()
					for (const key of keys) {
						if (key !== 'name' && key !== 'email') {
							storage.remove({ key })
						}
					}
					router.replace('/signin')
					return error
				}

				const serverError = await error.response.json()
				return serverError as HTTPError
			},
		],
	},
})

export { api, API_PARAMS, type ApiResponse }

