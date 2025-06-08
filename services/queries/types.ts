import type { ApiMeta, PaginatedResponse } from '@/types'

export type Video = {
	secure_url: string
	derived_url: string
	duration: number
}

export type CoursesResp = PaginatedResponse<{
	subject_id: string
	subject_createdOn: string
	subject_updatedOn: string
	subject_updatedBy: any
	subject_deletedOn: any
	subject_deletedBy: any
	subject_isDeleted: boolean
	subject_isBlocked: boolean
	subject_name: string
	subject_class: string
	subject_examination: string
	subject_examination_bundle: string
}>

export type leaderboardResp = {
	my_leader_board: Array<{
		leaderboard_id: string
		leaderboard_user: string
		leaderboard_points: number
		leaderboard_examination: string
		leaderboard_examination_bundle: string
		examination_bundle_name: string
		examination_name: string
		user_id: string
		user_first_name: string
		user_last_name: string
		user_email: string
		user_profile_image: string
		position: string
	}>
	data: Array<{
		leaderboard_id: string
		leaderboard_user: string
		leaderboard_points: number
		leaderboard_examination: string
		leaderboard_examination_bundle: string
		examination_bundle_name: string
		examination_name: string
		user_id: string
		user_first_name: string
		user_last_name: string
		user_email: string
		user_profile_image: any
		position: string
	}>
	meta: ApiMeta
}
export type SingleBundleResp = {
		id: string
		name: string
		description: string
		enrolled: number
		raters: number
		amount: number
		is_bought: boolean
		banner: string
		start_date: string
		end_date: string
		examination: {
			id: string
			name: string
		}
		max_subjects: number
		extra_charge: number
		amount_per_subject: number
		allow_extra_subjects: string
		rating: string
		number_of_subjects: number
		average_downloadable_materials: number
		subjects: Array<{
			id: string
			createdOn: string
			updatedOn: string
			updatedBy: any
			deletedOn: any
			deletedBy: any
			isDeleted: boolean
			isBlocked: boolean
			name: string
			videos: Array<Video>
			class?: string
			examination: string
			examination_bundle: string
			bench_mark: number
			description: string
			number_of_chapters: number
			number_of_materials: number
			total_quizes: number
			chapters: Array<{
				id: string
				createdOn: string
				updatedOn: string
				updatedBy: any
				deletedOn: any
				deletedBy: any
				isDeleted: boolean
				isBlocked: boolean
				subject_id: string
				name: string
				sequence: number
				images: Array<string>
				videos: Array<Video>
				content: string
				bench_mark: number
				modules: Array<{
					id: string
					createdOn: string
					updatedOn: string
					updatedBy: any
					deletedOn: any
					deletedBy: any
					isDeleted: boolean
					isBlocked: boolean
					chapter: string
					title: string
					sequence: number
					images: Array<string>
					videos: Array<string>
					content: string
					tutor: string
					attachments: Array<string>
				}>
			}>
		}>
		reviews: Array<{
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
		}>
	}

export type SingleCourseResp = {
	id: string
	user_id: string
	subject_id: {
		id: string
		name: string
		description: string
		banner: string
		chapter_dripping: 'YES' | 'NO'
	}
	chosen_bundle: string
	progress: number
	status: string
	current_chapter: {
		id: string
		name: string
		shuffle_questions: 'YES' | 'NO'
		skip_questions: 'YES' | 'NO'
		timer_minute: number
		timer_hour: number
		attempt_limit: number
		attempt_reset: number
	}
	current_progress_percentage: number
	current_chapter_progress_percentage: number
	current_chapter_module: string
	current_module_progress_percentage: number
	score: number
	cut_off: number
	quiz_attempts_limit: number
	chapters: ChapterResp[]
}

export type ChapterResp = {
	id: string
	createdOn: string
	updatedOn: string
	isDeleted: boolean
	isBlocked: boolean
	subject_id: string
	name: string
	sequence: number
	banner: string
	images: Array<string>
	videos: Array<string>
	content: string
	bench_mark: number
	shuffle_questions: string
	skip_questions: string
	timer_minute: number
	timer_hour: number
	attempt_limit: number
	attempt_reset: number
	current_chapter_module: string
	is_completed: boolean
	current_chapter_progress_percentage: number
	current_module_progress_percentage: number
	current_chapter_module_details: {
		id: string
		title: string
		sequence: number
		content: string
		attachments: Array<string>
		progress: number
	}
	modules: Array<ChapterModuleProps>
	quizes: Array<{
		id: string
		createdOn: string
		updatedOn: string
		isDeleted: boolean
		isBlocked: boolean
		user_id: string
		course: string
		chapter: string
		module: string
		score: number
		bench_mark: number
		is_passed: boolean
		attempts: number
		is_recorded: boolean
	}>
	no_of_quizes: number
	overall_attempts: number
}

export type ChapterModuleProps = {
	attachments: Array<string>
	attempts: number
	chapter: string
	content: string
	createdOn: string
	id: string
	images: Array<string>
	is_completed?: boolean
	is_passed?: boolean
	overall_attempts: number
	progress?: number
	quiz_attempts_left: number
	quiz_attempts_limit: number
	quizes: Array<{
		id: string
		createdOn: string
		updatedOn: string
		isDeleted: boolean
		isBlocked: boolean
		user_id: string
		course: string
		chapter: string
		module: string
		score: number
		bench_mark: number
		is_passed: boolean
		attempts: number
		is_recorded: boolean
	}>
	sequence: number
	title: string
	tutor?: {
		first_name: string
		last_name: string
		phone_number: string
		email: string
	}
	updatedOn: string
	video_array: Array<{
		duration: number
		secure_url: string
		derived_url: string
	}>
}

