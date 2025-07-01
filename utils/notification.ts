// utils/NotificationService.js - Complete service with sound, badge, and display
import { api } from '@/services/api'
import { endpoints } from '@/services/endpoints'
import messaging, {
	getMessaging,
	type FirebaseMessagingTypes,
} from '@react-native-firebase/messaging'
import * as Haptics from 'expo-haptics'
import * as Notifications from 'expo-notifications'
import { Alert, Platform } from 'react-native'
import { captureError } from './crash-reporting'

Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldPlaySound: true,
		shouldSetBadge: true,
		shouldShowBanner: true,
		shouldShowList: true,
		priority: Notifications.AndroidNotificationPriority.HIGH,
	}),
})

export const NotificationService = {
	async initialize() {
		try {
			// Request Expo notification permissions
			const { status: existingStatus } = await Notifications.getPermissionsAsync()
			let finalStatus = existingStatus

			if (existingStatus !== 'granted') {
				const { status } = await Notifications.requestPermissionsAsync()
				finalStatus = status
			}

			if (finalStatus !== 'granted') {
				Alert.alert(
					'Permission Required',
					'Notifications must be enabled to receive push notifications about orders and updates.'
				)
				return false
			}

			// Request FCM permissions
			const authStatus = await getMessaging().requestPermission()
			const enabled =
				authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
				authStatus === messaging.AuthorizationStatus.PROVISIONAL

			if (!enabled) {
				throw new Error('FCM permission denied')
			}

			// Setup notification channels (Android)
			if (Platform.OS === 'android') {
				Notifications.setNotificationChannelAsync('default', {
					name: 'default',
					importance: Notifications.AndroidImportance.HIGH,
					vibrationPattern: [0, 250, 250, 250],
					lightColor: '#6F42C17C',
					enableVibrate: true,
					bypassDnd: true,
					enableLights: true,
					showBadge: true,
					lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
				})
			}

			return true
		} catch (error) {
			captureError({
				error,
				type: 'HANDLED',
				name: 'Failed to initialize notifications',
			})
			return false
		}
	},
	async getToken() {
		try {
			const token = await getMessaging().getToken()
			return token
		} catch (error) {
			captureError({
				error,
				type: 'HANDLED',
				name: 'Failed to get FCM token',
			})
			return null
		}
	},
	setupMessageHandlers() {
		// Background/quit state handlers (FCM handles automatically)
		getMessaging().onNotificationOpenedApp(remoteMessage => {
			Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
			NotificationService.handleNotificationTap(remoteMessage)
			this.clearBadge() // Clear badge when app is opened
		})

		getMessaging()
			.getInitialNotification()
			.then(remoteMessage => {
				if (remoteMessage) {
					Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
					this.handleNotificationTap(remoteMessage)
					this.clearBadge()
				}
			})

		// // Handle Expo notification responses (when user taps)
		// const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
		// 	console.log('Expo notification tapped:', response)
		// 	this.handleNotificationTap(response.notification.request.content)
		// 	this.clearBadge()
		// })

		// Token refresh
		getMessaging().onTokenRefresh(token => {
			NotificationService.sendTokenToBackend(token)
		})
	},
	async displayForegroundNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage) {
		const { notification, data } = remoteMessage

		try {
			await Notifications.scheduleNotificationAsync({
				content: {
					title: notification?.title || 'New Notification',
					body: notification?.body || 'You have a new message',
					data: data || {},
					sound: 'default',
					priority: Notifications.AndroidNotificationPriority.HIGH,
				},
				trigger: null, // Show immediately
			})
		} catch (error) {
			captureError({
				error,
				type: 'HANDLED',
				name: 'Error displaying foreground notification',
			})
		}
	},
	async updateBadgeFromMessage(remoteMessage: Notifications.FirebaseRemoteMessage) {
		//  FirebaseMessagingTypes.RemoteMessage
		const badgeCount = remoteMessage.data?.badge
		if (badgeCount !== undefined) {
			// biome-ignore lint/style/useNumberNamespace: <explanation>
			await Notifications.setBadgeCountAsync(parseInt(badgeCount))
		}
	},
	async handleNotificationTap(notificationContent: FirebaseMessagingTypes.RemoteMessage) {
		const data = notificationContent.data || notificationContent

		// Handle different actions based on data
		// switch (data?.data) {
		// 	case 'order':
		// 		console.log('Navigate to:', data)
		// 		// navigation.navigate(data.screen, JSON.parse(data.params || '{}'));
		// 		break
		// 	case 'attention':
		// 		console.log('Open URL:', data)
		// 		// Linking.openURL(data.url);
		// 		break
		// 	default:
		// 		console.log('Default notification action')
		// }
	},
	async setBadge(count: number) {
		try {
			await Notifications.setBadgeCountAsync(count)
		} catch (error) {
			console.error('Error setting badge:', error)
		}
	},
	async clearBadge() {
		try {
			await Notifications.setBadgeCountAsync(0)
		} catch (error) {
			console.error('Error clearing badge:', error)
		}
	},
	async incrementBadge() {
		try {
			const currentCount = await Notifications.getBadgeCountAsync()
			await Notifications.setBadgeCountAsync(currentCount + 1)
		} catch (error) {
			console.error('Error incrementing badge:', error)
		}
	},
	async subscribeToTopic(topic: string) {
		try {
			await messaging().subscribeToTopic(topic)
		} catch (error) {
			console.error('Failed to subscribe to topic:', error)
		}
	},
	async unsubscribeFromTopic(topic: string) {
		try {
			await messaging().unsubscribeFromTopic(topic)
		} catch (error) {
			console.error('Failed to unsubscribe from topic:', error)
		}
	},
	async sendTokenToBackend(token: string) {
		try {
			const response = await api.post(endpoints.notifications.add_token, {
				json: {
					player_id: token,
					type: 'USER',
				},
			})

			return response.status === 200
		} catch (error) {
			captureError({
				error,
				type: 'HANDLED',
				name: 'Failed to send token to server',
			})
			return false
		}
	},
}
