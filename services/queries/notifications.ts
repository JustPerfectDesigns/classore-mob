import { useInfiniteQuery } from '@/hooks/use-infinite-query'
import type { PaginatedResponse } from '@/types'
import { useMutation } from '@tanstack/react-query'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'

// <-- GET NOTIFICATIONS -->
export type Notification = {
	notification_id: string
	notification_title: string
	notification_sender: string
	notification_receiver: string
	notification_message: string
	notification_type: string
	notification_category: string
	notification_isRead: boolean
	notification_notification_type_id: string
	notification_notification_icon: string
}
type NotificationsResponse = PaginatedResponse<Notification>

export const getNotifications = async () => {
	return await api
		.get(endpoints.notifications.get_notifications)
		.json<ApiResponse<NotificationsResponse>>()
}
export const useGetNotificationsInfiniteQuery = () => {
	return useInfiniteQuery({
		queryKey: [endpoints.notifications.get_notifications],
		queryFn: getNotifications,
	})
}

// <-- CLEAR NOTIFICATIONS -->
const clearNotifications = async () => {
	return await api
		.put(endpoints.notifications.clear_notifications)
		.json<ApiResponse<NotificationsResponse>>()
}
export const useClearNotificationsMutation = () => {
	return useMutation({
		mutationKey: [endpoints.notifications.clear_notifications],
		mutationFn: clearNotifications,
	})
}
