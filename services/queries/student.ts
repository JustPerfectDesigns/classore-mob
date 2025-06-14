import { PAGINATION_PARAMS } from '@/constants/config'
import type { PaginatedResponse } from '@/types'
import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'
import type { ApiParams } from '../types'
import type { ChapterResp, SingleCourseResp } from './types'

export type MyCoursesResp = PaginatedResponse<{
	course_id: string
	course_createdOn: string
	course_user_id: string
	course_subject_id: string
	course_chosen_bundle: string
	course_progress: number
	course_status: string
	course_current_chapter?: string
	course_current_progress_percentage: number
	subject_id: string
	subject_name: string
	examBundle_id: string
	examBundle_name: string
	examBundle_start_date: string
	examBundle_end_date: string
	subject_description: string
	subject_banner: string
	chapter_id: string
	chapter_name?: string
	no_of_videos: number
	no_of_attachments: number
	examBundle_banner: string
}>
type MyCoursesParams = Partial<
	ApiParams & {
		status?: 'ONGOING' | 'PENDING' | 'COMPLETED'
		examination_bundle: string
		examination: string
	}
>
const getCourses = async (params: MyCoursesParams) => {
	return await api
		.get(endpoints.student.get_my_courses, {
			searchParams: {
				...PAGINATION_PARAMS,
				...(params.status && { status: params.status }),
				...(params.examination_bundle && {
					examination_bundle: params.examination_bundle,
				}),
				...(params.examination && { examination: params.examination }),
			},
		})
		.json<ApiResponse<MyCoursesResp>>()
}
export const useGetMyCoursesQuery = (params: MyCoursesParams) => {
	return useQuery({
		queryKey: [endpoints.student.get_my_courses, { params }],
		queryFn: () => getCourses(params),
		select: data => data.data.data,
		staleTime: 1000 * 60 * 2, // 2 minutes
		gcTime: 1000 * 60 * 2,
	})
}

// <-- GET COURSE -->
const getCourse = async (course_id: string) => {
	return await api
		.get(`${endpoints.student.get_single_course}/${course_id}`)
		.json<ApiResponse<SingleCourseResp>>()
}
export const useGetCourseQuery = ({
	course_id,
	refetchIntervalInBackground,
	refetchInterval,
}: {
	course_id: string
	refetchIntervalInBackground?: boolean
	refetchInterval?: number
}) => {
	return useQuery({
		queryKey: [endpoints.student.get_single_course, { course_id }],
		queryFn: course_id ? () => getCourse(course_id) : skipToken,
		staleTime: 1000 * 60 * 1, // 1 minutes
		gcTime: 1000 * 60 * 1,
		select: data => data.data,
		refetchIntervalInBackground,
		refetchInterval,
	})
}

// <-- GET A CHAPTER -->

const getChapter = async (chapter_id: string) => {
	return api
		.get(`${endpoints.student.get_chapter}/${chapter_id}`)
		.json<ApiResponse<ChapterResp>>()
}
export const useGetChapterQuery = ({ chapter_id }: { chapter_id: string }) => {
	return useQuery({
		queryKey: [endpoints.student.get_chapter, { chapter_id }],
		queryFn: chapter_id ? () => getChapter(chapter_id) : skipToken,
		staleTime: 1000 * 60 * 1, // 1 minutes
		gcTime: 1000 * 60 * 1,
		select: data => data.data,
	})
}

// <-- UPDATE MODULE PROGRESS -->
type UpdateModulePayload = {
	course_id: string
	payload: {
		current_chapter_id?: string
		current_module_id?: string
		current_progress?: number
		module_id?: string
	}
}
export const updateModuleProgress = async (data: UpdateModulePayload) => {
	return api
		.put(`${endpoints.student.update_course_progress}/${data.course_id}`, {
			json: data.payload,
		})
		.json<ApiResponse<null>>()
}
export const useUpdateModuleProgressMutation = () => {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: updateModuleProgress,
		mutationKey: [endpoints.student.update_course_progress],
		onSuccess: () => {
			setInterval(() => {
				queryClient.invalidateQueries({
					queryKey: [endpoints.student.get_chapter],
				})
				queryClient.invalidateQueries({
					queryKey: [endpoints.student.get_single_course],
				})
			}, 1000 * 60 * 1)
		},
		onError: () => {},
	})
}

// <-- START COURSE -->
type StartCoursePayload = {
	chapter_id: string
	current_progress: number
}
export const startCourseMutation = async (
	payload: StartCoursePayload,
	course_id: string
) => {
	return api
		.put(`${endpoints.student.start_course}/${course_id}`, {
			json: payload,
		})
		.json<ApiResponse<null>>()
}
export const useStartCourseMutation = ({
	course_id,
}: { course_id: string }) => {
	return useMutation({
		mutationKey: [endpoints.student.start_course, { course_id }],
		mutationFn: (payload: StartCoursePayload) =>
			startCourseMutation(payload, course_id),
	})
}

// <--- FETCH MODULE QUIZZES -->
export type QuizResp = PaginatedResponse<{
	__typename?: 'Question'
	question_id: string
	question_createdOn?: Date
	question_updatedOn?: Date
	question_updatedBy?: string
	question_deletedOn?: Date
	question_deletedBy?: string
	question_isDeleted: boolean
	question_isBlocked: boolean
	question_sequence: 1
	question_content: string
	question_question_type: string
	question_images: string[]
	question_videos: string[]
	question_subject: string
	question_chapter: string
	question_module: null
	question_score: number
	options: Array<{
		__typename: 'Option'
		id: string
		sequence_number: number
		content: string
		images: string[]
		videos: string[]
		subject: string
		chapter: string
		question: string
	}>
}>
type QuizParams = Partial<ApiParams & { module_id: string }>
const fetchModuleQuizzes = async (params: QuizParams) => {
	return await api
		.get(endpoints.student.get_module_quiz, {
			searchParams: {
				page: 1,
				limit: 100,
				...(params.module_id && { module_id: params.module_id }),
			},
		})
		.json<ApiResponse<QuizResp>>()
}
export const useFetchQuizQuery = (params: QuizParams) => {
	return useQuery({
		queryKey: [endpoints.student.get_module_quiz, { params }],
		queryFn: params.module_id ? () => fetchModuleQuizzes(params) : skipToken,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
		select: data => data.data,
	})
}

// <-- SUBMIT QUIZ -->
type SubmitQuizPayload = {
	module: string
	answers: {
		question: string
		option: string
		input_content?: string
	}[]
}
export type SubmitQuizResp = {
	user_id: string
	module: string
	chapter: string
	attempts: number
	course: string
	bench_mark: number
	isDeleted: boolean
	isBlocked: boolean
	score: number
	is_recorded: boolean
	id: string
	createdOn: string
	updatedOn: string
	is_passed: boolean
	details: Array<{
		question: {
			id: string
			number: number
		}
		chosen_option: {
			id: string
			content: string
		}
		is_correct: boolean
	}>
	attempts_left: number
	attempts_limit: number
	chapter_name: string
	module_name: string
}
const submitQuiz = async (payload: SubmitQuizPayload) => {
	return await api
		.post(endpoints.student.submit_quiz, {
			json: payload,
		})
		.json<ApiResponse<SubmitQuizResp>>()
}
export const useSubmitQuizMutation = () => {
	return useMutation({
		mutationKey: [endpoints.student.submit_quiz],
		mutationFn: submitQuiz,
		onSuccess: () => {},
		onError: () => {},
	})
}
