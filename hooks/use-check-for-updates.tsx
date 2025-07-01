import { captureError } from '@/utils/crash-reporting'
import { checkForUpdateAsync, fetchUpdateAsync } from 'expo-updates'
import * as React from 'react'
import { Alert } from 'react-native'

export const useCheckForUpdate = (showSuccess = false) => {
	const [loading, setLoading] = React.useState('')

	const checkForUpdate = async () => {
		if (__DEV__) {
			if (showSuccess) {
				Alert.alert('Development', "Can't check for updates in development.")
			}
			return
		}

		try {
			setLoading('Checking...')
			const update = await checkForUpdateAsync()

			if (update.isAvailable) {
				setLoading('Updating...')
				await fetchUpdateAsync()

				// if (showSuccess) {
				// 	Alert.alert(
				// 		'App successfully updated',
				// 		'The app has been updated to the latest version. The app will now restart.'
				// 	)

				// 	setTimeout(() => {
				// 		reloadAsync()
				// 	}, 1000)
				// }
			} else if (showSuccess) {
				setLoading('')
				Alert.alert('Up to date', 'You already have the latest version of the app.')
			}
		} catch (error) {
			setLoading('')
			captureError({
				error,
				type: 'HANDLED',
				name: 'Error checking for updates',
			})
		} finally {
			setLoading('')
		}
	}

	return { loading, checkForUpdate }
}
