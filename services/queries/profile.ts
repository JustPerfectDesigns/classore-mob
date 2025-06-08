import { IS_IOS } from '@/constants/platform'
import { useSetToken } from '@/store/global'
import { storage } from '@/utils/storage'
import {
	queryOptions,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'
import { router } from 'expo-router'
import { toast } from 'sonner-native'
import { type ApiResponse, api } from '../api'
import { endpoints } from '../endpoints'
import { queryClient } from '../query-wrapper'
import type { UserProps } from './auth'

// <-- GET USER PROFILE -->
const getProfile = async () => {
	return await api
		.get(endpoints.auth.get_profile)
		.json<ApiResponse<UserProps['user_details']>>()
}
export const fetchProfileQueryOptions = queryOptions({
	queryKey: [endpoints.auth.get_profile],
	queryFn: getProfile,
	staleTime: Number.POSITIVE_INFINITY,
	gcTime: Number.POSITIVE_INFINITY,
	select: data => data.data,
})
export const useGetProfileQuery = () => {
	return useQuery(fetchProfileQueryOptions)
}

// <-- UPDATE USER PROFILE -->
type UpdateProfilePayload = Partial<{
	first_name: string
	last_name: string
	email: string
	phone_number: string
	profile_image: string
	birthday: string // format : DD/MM/YYYY
	description: string
}>
const updateProfile = async (payload: UpdateProfilePayload) => {
	const formdata = new FormData()
	payload.first_name && formdata.append('first_name', payload.first_name)
	payload.last_name && formdata.append('last_name', payload.last_name)
	payload.email && formdata.append('email', payload.email)
	payload.phone_number && formdata.append('phone_number', payload.phone_number)
	payload.description && formdata.append('description', payload.description)
	payload.birthday && formdata.append('birthday', payload.birthday)

	if (payload.profile_image) {
		const file = await fetch(payload.profile_image)
		const blob = await file.blob()

		// @ts-expect-error
		formdata.append('profile_image', {
			uri: IS_IOS
				? payload.profile_image.replace('file://', '')
				: payload.profile_image,
			// @ts-expect-error
			name: blob?._data?.name,
			type: blob.type,
		})
	}

	return await api
		.put(endpoints.auth.update_profile, {
			body: formdata,
			headers: {
				'Content-Type': 'multipart/form-data',
			},
		})
		.json<ApiResponse<UserProps['user_details']>>()
}
export const useUpdateProfileMutation = () => {
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: [endpoints.auth.update_profile],
		mutationFn: updateProfile,
		onSuccess: data => {
			storage.remove({ key: 'user' })
			toast.success('Profile updated successfully!')
			storage.save({
				key: 'user',
				value: {
					name: `${data.data.first_name} ${data.data.last_name}`,
					email: data.data.email,
					profile_image: data.data.profile_image,
				},
			})

			queryClient.invalidateQueries({
				queryKey: [endpoints.auth.get_profile],
			})
		},
	})
}

// <-- ADD MY GUARDIAN -->
type AddMyGuardianPayload = {
	first_name: string
	last_name: string
	email?: string
	phone_number: string
}
const addMyGuardian = async (payload: AddMyGuardianPayload) => {
	return await api
		.post(endpoints.auth.add_my_guardian, {
			json: payload,
		})
		.json<ApiResponse<null>>()
}
export const useAddMyGuardianMutation = () => {
	return useMutation({
		mutationKey: [endpoints.auth.add_my_guardian],
		mutationFn: addMyGuardian,
		onSuccess: () => {
			toast.success('Guardian added successfully!')
			storage.remove({ key: 'complete_reg' })
		},
	})
}

// <-- CHANGE PASSWORD -->
type ChangePasswordPayload = {
	old_password: string
	new_password: string
}
const changePassword = async (payload: ChangePasswordPayload) => {
	return await api
		.put(endpoints.auth.change_password, {
			json: payload,
		})
		.json<ApiResponse<null>>()
}
export const useChangePasswordMutation = () => {
	const setToken = useSetToken()

	return useMutation({
		mutationKey: [endpoints.auth.change_password],
		mutationFn: changePassword,
		onSuccess: () => {
			toast.success(
				'Password changed successfully! Login with your new password'
			)
			setToken(null)
			storage.clear()
			queryClient.clear()
			router.replace('/(auth)/signin')
		},
	})
}
