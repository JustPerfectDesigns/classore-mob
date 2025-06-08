export type ApiMeta = {
	page: number
	take: number
	itemCount: number
	pageCount: number
	hasPreviousPage: boolean
	hasNextPage: boolean
}

export type PaginatedResponse<T> = {
	data: T[]
	meta: ApiMeta
}

export type ApiNode = {
	createdOn: string
	updatedOn: string
	updatedBy: any
	deletedOn: any
	deletedBy: any
	isDeleted: boolean
	isBlocked: boolean
}

export type CurrentUser = {
	name: string
	email: string
	profile_image: string
}

export type AnsweredQuestionProps = {
	questionId: string
	selectedAnswer: string
	input_content?: string
}