import { PAGINATION_PARAMS } from '@/constants/config'
import { skipToken, useMutation, useQuery } from '@tanstack/react-query'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'
import type { ApiParams } from '../types'
import type { leaderboardResp } from './types'

// <-- VIEW LEADERBOARD -->
type LeaderboardParams = Partial<
	ApiParams & {
		examination: string
		examination_bundle: string
	}
>
const getLeaderboard = async (params: LeaderboardParams) => {
	return await api
		.get(endpoints.student.get_leaderboard, {
			searchParams: {
				...PAGINATION_PARAMS,
				...params,
				// ...(params.examination && { examination: params.examination }),
				// ...(params.examination_bundle && {
				// 	examination_bundle: params.examination_bundle,
				// }),
			},
		})
		.json<ApiResponse<leaderboardResp>>()
}

export const useGetLeaderboardQuery = (params: LeaderboardParams) => {
	return useQuery({
		queryKey: [endpoints.student.get_leaderboard, { params }],
		queryFn:
			params.examination && params.examination_bundle
				? () => getLeaderboard(params)
				: skipToken,
		select: data => data.data,
	})
}

// <-- UPCOMING EVENTS -->
type EventParams = Partial<{
	timeline: 'THIS_MONTH' | 'THIS_WEEK' | 'THIS_YEAR' | 'TODAY'
	month: number
	year: number
}>
export type EventsResp = Array<{
	date: string
	day: number
	events: Array<{
		id: string
		createdOn: string
		category_id: {
			id: string
			name: string
		}
		sub_category: {
			id: string
			name: string
		}
		subject: {
			id: string
			name: string
		}
		event_day: number
		date: string
		start_hour: number
		end_hour: number
		is_active: boolean
		title: string
	}>
}>
const getUpcomingEvents = async (params: EventParams) => {
	return await api
		.get(endpoints.student.get_events, {
			searchParams: {
				...(params.timeline && { timeline: params.timeline }),
				...(params.month && { month: params.month }),
				...(params.year && { year: params.year }),
			},
		})
		.json<ApiResponse<EventsResp>>()
}
export const useGetUpcomingEventsQuery = (params: EventParams) => {
	return useQuery({
		queryKey: [endpoints.student.get_events, { params }],
		queryFn: () => getUpcomingEvents(params),
		select: data => data.data,
	})
}

// <-- DELETE ACCOUNT -->
type DeleteAccountParams = {
	id: string
	reason_for_account_delete: string
}
const deleteAccount = async (params: DeleteAccountParams) => {
	return await api
		.put(endpoints.others.delete_entity, {
			json: {
				type: 'USER',
				id: params.id,
				reason_for_account_delete: params.reason_for_account_delete,
			},
		})
		.json<ApiResponse<any>>()
}
export const useDeleteAccountMutation = () => {
	return useMutation({
		mutationFn: deleteAccount,
	})
}
