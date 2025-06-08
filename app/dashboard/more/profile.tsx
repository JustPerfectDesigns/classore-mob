import { PageHeader } from '@/components/page-header'
import { DeleteAccountSheet } from '@/components/sheets/delete-account'
import { getInitials } from '@/lib/string'
import {
	useGetProfileQuery,
	useUpdateProfileMutation,
} from '@/services/queries/profile'
import { Avatar, AvatarFallback, AvatarImage } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { DateTimeInput } from '@/ui/date-time-input'
import { IconImage } from '@/ui/image'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns/format'
import * as ImagePicker from 'expo-image-picker'
import * as React from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Pressable } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import { z } from 'zod'

const schema = z.object({
	first_name: z.string().min(1, { message: 'Please enter your first name' }),
	last_name: z.string().min(1, { message: 'Please enter your last name' }),
	email: z
		.string()
		.min(1, { message: 'Please enter your email address' })
		.email('Please enter a valid email'),
	phone_number: z
		.string()
		.min(1, { message: 'Please enter your phone number' })
		.min(11, { message: 'Phone number must be at least 11 characters' })
		.max(11, { message: 'Phone number must be at most 11 characters' }),
	description: z.string().min(1, { message: 'Please enter your description' }).or(z.literal('')),
	birthday: z
		.string({ message: 'Please enter your birthday' })
		.transform(d => new Date(d))
		.transform(d => format(d, 'MM/dd/yyyy')),
	profile_image: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const Profile = () => {
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const { data: user } = useGetProfileQuery()

	const { control, handleSubmit, setValue } = useForm({
		resolver: zodResolver(schema),
		values: {
			first_name: user?.first_name ?? '',
			last_name: user?.last_name ?? '',
			email: user?.email ?? '',
			phone_number: user?.phone_number ?? '',
			description: user?.description ?? '',
			// @ts-expect-error
			birthday: user?.birthday ? new Date(user.birthday) : '',
			profile_image: user?.profile_image ?? undefined,
		},
	})
	const avatar = useWatch({
		control,
		name: 'profile_image',
	})

	const fullname = `${user?.first_name} ${user?.last_name}`

	const openSheet = () => sheetRef.current?.present()
	const chooseImage = async () => {
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ['images'],
			allowsEditing: true,
			quality: ImagePicker.UIImagePickerControllerQualityType.Medium,
		})

		if (result.canceled) return
		setValue('profile_image', result.assets[0].uri)
	}

	const updateProfile = useUpdateProfileMutation()
	const onSubmit = (data: FormValues) => {
		updateProfile.mutate(data)
	}

	return (
		<>
			<View className='flex-1 bg-weak'>
				<KeyboardAwareScrollView
					bottomOffset={24}
					contentContainerClassName='pb-safe-offset-16'>
					<PageHeader title='My Profile' />

					<View className='p-6 gap-3'>
						<View className='p-4 flex-row rounded-xl bg-white items-center justify-between'>
							<Avatar className='size-[70]'>
								<AvatarImage
									source={{
										uri: avatar ?? user?.profile_image,
									}}
									className='size-[70]'
								/>
								<AvatarFallback>{getInitials(fullname ?? '')}</AvatarFallback>
							</Avatar>

							<View className='flex-row items-center gap-3'>
								<Pressable
									onPress={chooseImage}
									className='flex-row items-center gap-2 py-2 px-5 rounded-md border border-soft-200'>
									<IconImage
										source={require('@/assets/icons/image.svg')}
										className='size-5'
									/>
									<Text variant='medium' className='text-sub text-sm'>
										Change Image
									</Text>
								</Pressable>

								<Pressable
									accessibilityLabel='Delete profile image'
									onPress={() =>
										setValue('profile_image', user?.profile_image ?? undefined)
									}
									className='p-2 rounded-md border border-soft-200'>
									<IconImage
										source={require('@/assets/icons/delete-bin.svg')}
										className='size-5'
									/>
								</Pressable>
							</View>
						</View>

						<View className='p-4 rounded-xl gap-5 bg-white'>
							<Input
								control={control}
								name='first_name'
								label='First Name'
								placeholder='John'
								className='capitalize'
							/>

							<Input
								control={control}
								name='last_name'
								label='Last Name'
								placeholder='John'
								className='capitalize'
							/>

							<Input
								control={control}
								name='email'
								label='Email Address'
								placeholder='name@email.com'
								disabled
							/>

							<DateTimeInput
								control={control}
								name='birthday'
								label='Date of Birth'
								placeholder='DD-MM-YYYY'
							/>

							<Input
								control={control}
								name='phone_number'
								label='Phone Number'
								placeholder='08123456789'
								maxLength={11}
								keyboardType='numeric'
							/>

							<Input
								control={control}
								name='description'
								label='Describe Yourself'
								placeholder='Type here'
								multiline
								numberOfLines={4}
								className='android:align-top min-h-24'
							/>
						</View>

						<Pressable
							onPress={openSheet}
							className='p-4 bg-error/5 rounded-xl active:opacity-80'>
							<Text className='text-center text-error'>Delete Account</Text>
						</Pressable>
					</View>
				</KeyboardAwareScrollView>

				<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
					{/* <Button
						disabled={updateProfile.isPending}
						variant='outline'
						className='flex-1'>
						Reset Changes
					</Button> */}

					<Button
						disabled={updateProfile.isPending}
						className='flex-1'
						onPress={handleSubmit(onSubmit)}>
						{updateProfile.isPending ? <Spinner /> : 'Save Changes'}
					</Button>
				</View>
			</View>

			<DeleteAccountSheet ref={sheetRef} />
		</>
	)
}

export default Profile
