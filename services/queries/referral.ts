import { PAGINATION_PARAMS } from '@/constants/config'
import { useInfiniteQuery } from '@/hooks/use-infinite-query'
import type { PaginatedResponse } from '@/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner-native'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'

// <-- GET MY REFERRALS -->
export type ReferralResp = PaginatedResponse<{
	referral_id: string
	referral_referrer_id: string
	referral_referee_id: string
	referral_type: string
	referral_referee_type: string
	referral_verified: boolean
	referral_redeemed: boolean
	referral_referral_code: string
	referral_points: number
	user_first_name: string
	user_last_name: string
	user_email: string
	user_profile_image: string
}>
const getReferrals = async () => {
	return await api.get(endpoints.referrals.get_referrals).json<ApiResponse<ReferralResp>>()
}

export const useGetReferralsInfiniteQuery = () => {
	return useInfiniteQuery({
		queryKey: [endpoints.referrals.get_referrals],
		queryFn: getReferrals,
	})
}

// <-- GET MY WITHDRAWALS -->
export type WithdrawalResp = PaginatedResponse<{
	withdrawal_id: string
	withdrawal_copied_from: string
	withdrawal_createdOn: string
	withdrawal_updatedOn: string
	withdrawal_amount: number
	withdrawal_account_name: string
	withdrawal_account_nullable: string
	withdrawal_account_number: string
	withdrawal_user_id: string
	withdrawal_bank_detail_id: string
	withdrawal_bank_id: string
	withdrawal_status: string
}>
type WithdrawalParams = {
	txn_status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | (string & {})
}

const getWithdrawals = async (params: WithdrawalParams) => {
	return await api
		.get(endpoints.referrals.get_withdrawals, {
			searchParams: {
				...PAGINATION_PARAMS,
				...(params.txn_status && { txn_status: params.txn_status }),
			},
		})
		.json<ApiResponse<WithdrawalResp>>()
}

export const useGetWithdrawalsInfiniteQuery = (params: WithdrawalParams) => {
	return useInfiniteQuery({
		queryKey: [endpoints.referrals.get_withdrawals, { params }],
		queryFn: () => getWithdrawals(params),
	})
}

// <-- GET REFERRAL POINTS -->
export type PointsResp = {
	total_converted_points: number
	total_available_points: number
	data: Array<{
		classore_point_id: string
		classore_point_user_id: string
		classore_point_purpose: string
		classore_point_verified: boolean
		classore_point_redeemed: boolean
		classore_point_conversion_factor: string
		classore_point_points: number
		classore_point_currency_value: number
	}>
}

const getPoints = async () => {
	return await api.get(endpoints.referrals.get_points).json<ApiResponse<PointsResp>>()
}

export const useGetReferralPointsQuery = () => {
	return useQuery({
		queryKey: [endpoints.referrals.get_points],
		queryFn: getPoints,
	})
}

// <-- GET BANK DETAILS -->
export type BankResp = PaginatedResponse<{
	bank_id: string
	bank_copied_from?: string
	bank_createdOn?: Date
	bank_updatedOn?: Date
	bank_updatedBy?: string
	bank_deletedOn?: Date
	bank_deletedBy?: string
	bank_isDeleted: boolean
	bank_isBlocked: boolean
	bank_name: string
	bank_slug: string
	bank_code: string
	bank_longcode: string
}>

const getBanks = async () => {
	return await api
		.get(endpoints.referrals.get_banks, {
			searchParams: {
				page: 1,
				limit: 200,
			},
		})
		.json<ApiResponse<BankResp>>()
}
export const useGetBanksQuery = () => {
	return useQuery({
		queryKey: [endpoints.referrals.get_banks],
		queryFn: getBanks,
		select: data => data.data,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	})
}

// <-- GET ACCOUNT DETAILS -->
export type AccountDetailsResp = {
	bank_details: Array<{
		bank_detail_id: string
		bank_detail_createdOn: string
		bank_detail_updatedOn: string
		bank_detail_isDeleted: boolean
		bank_detail_isBlocked: boolean
		bank_detail_account_number: string
		bank_detail_account_name: string
		bank_detail_user_id: string
		bank_detail_bank_id: string
		bank_detail_bank_name: string
	}>
	wallet: {
		id: string
		createdOn: string
		updatedOn: string
		isDeleted: boolean
		isBlocked: boolean
		user_id: string
		admin_id: string
		current_balance: number
		currency: string
	}
}

const getAccountDetails = async () => {
	return await api
		.get(endpoints.referrals.get_account_details)
		.json<ApiResponse<AccountDetailsResp>>()
}
export const useGetAccountDetailsQuery = () => {
	return useQuery({
		queryKey: [endpoints.referrals.get_account_details],
		queryFn: getAccountDetails,
		select: data => data.data.bank_details,
		staleTime: Number.POSITIVE_INFINITY,
		gcTime: Number.POSITIVE_INFINITY,
	})
}

// <-- ADD BANK DETAILS -->
type AddBankDetailsParams = {
	account_number: string
	bank_id: string
}
const addBankDetails = async (payload: AddBankDetailsParams) => {
	return await api
		.post(endpoints.referrals.add_bank_details, {
			json: payload,
		})
		.json<ApiResponse<AccountDetailsResp>>()
}
export const useAddBankDetailsMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: addBankDetails,
		mutationKey: [endpoints.referrals.add_bank_details],
		onSuccess: () => {
			toast.success('Bank details added successfully')
			queryClient.invalidateQueries({
				queryKey: [endpoints.referrals.get_account_details],
			})
		},
	})
}

// <-- VERIFY BANK DETAILS -->
type VerifyBankDetailsParams = {
	bank_id: string
	account_number: string
}
type VerifyBankDetailsResp = {
	account_number: string
	account_name: string
	bank: string
}
const verifyBankDetails = async (params: VerifyBankDetailsParams) => {
	return await api
		.get(endpoints.referrals.verify_bank_details, {
			searchParams: params,
		})
		.json<ApiResponse<VerifyBankDetailsResp>>()
}
export const useVerifyBankDetailsMutation = () => {
	return useMutation({
		mutationFn: verifyBankDetails,
		mutationKey: [endpoints.referrals.verify_bank_details],
		onSuccess: () => {},
		onError: () => {
			toast.error('Bank details verification failed', {
				description: 'Please check your bank details and try again',
			})
		},
	})
}

// <-- Redeem Points -->
type RedeemPointsResponse = {
	total: number
	total_points: number
}
const redeemPoints = async () => {
	return await api
		.put(endpoints.referrals.redeem_points)
		.json<ApiResponse<RedeemPointsResponse>>()
}
export const useRedeemPointsMutation = () => {
	return useMutation({
		mutationFn: redeemPoints,
		mutationKey: [endpoints.referrals.redeem_points],
		onSuccess: () => {},
	})
}

// <-- Make Withdrawal -->
type MakeWithdrawalPayload = {
	amount: number
}
const makeWithdrawal = async (payload: MakeWithdrawalPayload) => {
	return await api
		.post(endpoints.referrals.make_withdrawals, {
			json: payload,
		})
		.json<ApiResponse<unknown>>()
}
export const useMakeWithdrawalMutation = () => {
	return useMutation({
		mutationFn: makeWithdrawal,
		mutationKey: [endpoints.referrals.make_withdrawals],
		onSuccess: () => {},
	})
}
