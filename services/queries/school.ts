import { useInfiniteQuery } from '@/hooks/use-infinite-query'
import { useAuthStore } from '@/store/auth'
import { useGlobalStore } from '@/store/global'
import type { PaginatedResponse } from '@/types'
import {
	queryOptions,
	skipToken,
	useMutation,
	useQuery,
} from '@tanstack/react-query'
import ky from 'ky'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'
import type { ApiParams } from '../types'
import type { SingleBundleResp, Video } from './types'

const pagination_params = {
	page: 1,
	limit: 15,
}

// <-- GET EXAMS -->
export type ExamsResp = PaginatedResponse<{
	examination_id: string
	examination_name: string
}>
const getExams = async () => {
	return await api
		.get(endpoints.school.get_exams, {
			searchParams: pagination_params,
		})
		.json<ApiResponse<ExamsResp>>()
}
export const getExamQueryOptions = queryOptions({
	queryKey: [endpoints.school.get_exams],
	queryFn: getExams,
	staleTime: Number.POSITIVE_INFINITY,
	gcTime: Number.POSITIVE_INFINITY,
	select: data => data.data.data,
})
export const useGetExamsQuery = () => {
	return useQuery(getExamQueryOptions)
}

// <-- GET EXAM BUNDLES -->
type ExamBundlesResp = PaginatedResponse<{
	examinationbundle_id: string
	examinationbundle_examination: string
	examinationbundle_name: string
	examinationbundle_amount: number
	examinationbundle_start_date: Date
	examinationbundle_end_date: Date
	examinationbundle_allowed_subjects: number
	examinationbundle_max_subjects: number
	examinationbundle_extra_charge: number
	examinationbundle_amount_per_subject: number
	examinationbundle_allow_extra_subjects: string
	examinationbundle_rating: number
	examination_name: string
	examinationbundle_banner: string
	subject_count: number
	enrolled: number
	raters: number
	total_video_duration_raw: number
	total_video_hours: number
}>
export type ExamBundle = ExamBundlesResp['data'][number]
type ExamBundleParams = Partial<
	ApiParams & {
		search: string
		exam_id: string
		is_popular: boolean
	}
>
const getExamBundles = async (params: ExamBundleParams) => {
	return await api
		.get(endpoints.school.get_exam_bundles, {
			searchParams: {
				...pagination_params,
				...(params.search && { search: params.search }),
				...(params.exam_id && { examination: params.exam_id }),
				...(params.is_popular && { is_popular: params.is_popular }),
			},
		})
		.json<ApiResponse<ExamBundlesResp>>()
}
export const useGetExamBundlesQuery = (params: ExamBundleParams) => {
	return useQuery({
		queryKey: [endpoints.school.get_exam_bundles, { params }],
		queryFn: () => getExamBundles(params),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
		select: data => data.data.data,
	})
}
export const useGetExamBundlesInfiniteQuery = (params: ExamBundleParams) => {
	return useInfiniteQuery({
		queryKey: [
			endpoints.school.get_exam_bundles,
			{
				search: params.search,
				exam_id: params.exam_id,
			},
		],
		queryFn: () => getExamBundles(params),
	})
}

// <-- GET SUBJECTS -->
type SubjectsResp = PaginatedResponse<{
	subject_id: string
	subject_name: string
	subject_class: string
	subject_examination: string
	subject_examination_bundle: string
}>
const getSubjects = async (id: string) => {
	return await api
		.get(endpoints.school.get_subjects, {
			searchParams: {
				...pagination_params,
				examination_bundle: id,
			},
		})
		.json<ApiResponse<SubjectsResp>>()
}
export const useGetBundleSubjectsQuery = ({ bundle_id }: { bundle_id: string }) => {
	return useQuery({
		queryKey: [endpoints.school.get_subjects, { bundle_id }],
		queryFn: bundle_id ? () => getSubjects(bundle_id) : skipToken,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
		select: data => data.data.data,
	})
}

// <-- SINGLE BUNDLE SUBJECT -->
type SubjectResp = {
	name: string
	description: string
	videos: Array<Video>
	examination: {
		id: string
		name: string
	}
	examination_bundle: {
		id: string
		name: string
	}
	chapter_dripping: string
	banner: string
	chapters: Array<{
		id: string
		name: string
		sequence: number
		images: Array<string>
		videos: Array<string>
		content: string
		modules: Array<{
			id: string
			copied_from: string
			createdOn: string
			updatedOn: string
			updatedBy: string
			deletedOn: string
			deletedBy: string
			isDeleted: boolean
			isBlocked: boolean
			chapter: string
			title: string
			sequence: number
			images: Array<string>
			videos: Array<string>
			video_array: Array<{
				duration: number
				secure_url: string
				derived_url: string
			}>
			content: string
			tutor: string
			attachments: Array<string>
			is_published: string
		}>
	}>
}
const getSubject = async (id: string) => {
	return await api
		.get(`${endpoints.school.get_single_subject}/${id}`)
		.json<ApiResponse<SubjectResp>>()
}
export const useGetSubjectQuery = ({ subject_id }: { subject_id: string }) => {
	return useQuery({
		queryKey: [endpoints.school.get_single_subject, { subject_id }],
		queryFn: subject_id ? () => getSubject(subject_id) : skipToken,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
		select: data => data.data,
	})
}

// <-- CREATE STUDY TIMELINE -->
type StudyTimelinePayload = {
	exam_type: string
	chosen_bundle: string
	subjects: Array<string>
}
type StudyTimelineResp = {
	end_date: string
	createdOn: string
	exam_bundle: {
		id: string
		name: string
		amount: number
	}
	exam_type: {
		id: string
		name: string
	}
	subjects: Array<{
		id: string
		name: string
	}>
	payment_link: {
		authorization_url: string
		link: string
		access_code: string
		reference: string
	}
}
const createStudyTimeline = async (payload: StudyTimelinePayload) => {
	const access_token = useAuthStore.getState().temp_token ?? useGlobalStore.getState().token

	return await ky
		.post(endpoints.school.create_study_timeline, {
			json: payload,
			headers: {
				Authorization: `Bearer ${access_token}`,
			},
		})
		.json<ApiResponse<StudyTimelineResp>>()
}
export const useCreateStudyTimelineMutation = () => {
	return useMutation({
		mutationKey: [endpoints.school.create_study_timeline],
		mutationFn: createStudyTimeline,
		onSuccess: () => {},
	})
}

// <-- UPDATE STUDY TIMELINE -->
type UpdateStudyTimelinePayload = {
	study_timeline_id: string
	subjects: Array<string>
	redirect_url?: string
}
type UpdateStudyTimelineResp = {
	end_date: string
	payment_link: {
		authorization_url: string
		link: string
		access_code: string
		reference: string
	}
}
const updateStudyTimeline = async (payload: UpdateStudyTimelinePayload) => {
	return await api
		.put(endpoints.school.update_study_timeline, {
			json: payload,
		})
		.json<ApiResponse<UpdateStudyTimelineResp>>()
}
export const useUpdateStudyTimelineMutation = () => {
	return useMutation({
		mutationKey: [endpoints.school.update_study_timeline],
		mutationFn: updateStudyTimeline,
	})
}

// <-- GET SINGLE BUNDLE -->
const getExamBundle = async (id: string) => {
	return await api
		.get(`${endpoints.school.get_single_bundle}/${id}`)
		.json<ApiResponse<SingleBundleResp>>()
}
export const useGetSingleExamBundleQuery = ({
	exam_id,
}: { exam_id: string }) => {
	return useQuery({
		queryKey: [endpoints.school.get_single_bundle, { exam_id }],
		queryFn: () => getExamBundle(exam_id),
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
		select: data => data.data,
	})
}

// <-- RENEW PLAN -->
type RenewPlanResp = {
	authorization_url: string
	link: string
	access_code: string
	reference: string
	amount: number
}
const renewPlan = async (id: string) => {
	return api
		.put(`${endpoints.school.renew_plan}/${id}`)
		.json<ApiResponse<RenewPlanResp>>()
}
export const useRenewPlanMutation = () => {
	return useMutation({
		mutationKey: ['renew-plan'],
		mutationFn: renewPlan,
	})
}