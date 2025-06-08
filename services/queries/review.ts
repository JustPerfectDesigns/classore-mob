import { PAGINATION_PARAMS } from '@/constants/config'
import type { PaginatedResponse } from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'
import type { ApiParams } from '../types'

export type ReviewResp = PaginatedResponse<{
		rating_id: string
		rating_comment: string
		rating_rating: number
		rating_examination: any
		rating_examination_bundle: string
		rating_subject: any
		rating_user: string
		rating_purpose: string
		user_first_name: string
		user_last_name: string
		user_profile_image: string
		rating_createdon: string
		user_user_type: 'STUDENT' | 'PARENT'
	}> & {
		overall_rating: number
	}
type GetReviewsParams = Partial<
	ApiParams & {
		purpose: 'EXAMINATION' | 'EXAM_BUNDLE' | 'COURSE'
		purpose_id: string
	}
>
const getReviews = async (params: GetReviewsParams) => {
	return await api
		.get(endpoints.review.get_reviews, {
			searchParams: {
				...PAGINATION_PARAMS,
				...params,
			},
		})
		.json<ApiResponse<ReviewResp>>()
}
export const useGetReviewsQuery = (params: GetReviewsParams) => {
	return useQuery({
		queryKey: [endpoints.review.get_reviews, { params }],
		queryFn: () => getReviews(params),
		select: data => data.data,
	})
}

//  <-- DROP A REVIEW -->
type DropReviewPayload = {
	comment: string
	id: string
	rating: number
	purpose: 'EXAMINATION' | 'EXAM_BUNDLE' | 'COURSE'
}
const dropReview = async (params: DropReviewPayload) => {
	return await api
		.post(endpoints.review.drop_review, {
			json: params,
		})
		.json<ApiResponse<any>>()
}
export const useDropReviewMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: [endpoints.review.drop_review],
		mutationFn: dropReview,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: [endpoints.review.get_reviews],
			})
		},
	})
}