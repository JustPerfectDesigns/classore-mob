import { PageHeader } from '@/components/page-header'
import {
	useAddBankDetailsMutation,
	useGetAccountDetailsQuery,
	useGetBanksQuery,
	useVerifyBankDetailsMutation,
} from '@/services/queries/referral'
import { colors } from '@/theme/colors'
import { Button } from '@/ui/button'
import { Input } from '@/ui/input'
import { View } from '@/ui/lean-view'
import { Select } from '@/ui/select'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import * as React from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller'
import * as z from 'zod'

const schema = z.object({
	account_number: z
		.string()
		.min(10, 'Account number cannot be less than 10 digits')
		.max(10, 'Account number cannot be less than 10 digits'),
	bank_id: z.string().min(1, 'Please select a bank'),
	account_name: z.string(),
})

type FormValues = z.infer<typeof schema>

const BankDetails = () => {
	const {
		data: accountDetails,
		isPending: accountDetailsPending,
		isError,
	} = useGetAccountDetailsQuery()
	const {
		control,
		handleSubmit,
		setValue,
		formState: { isDirty },
	} = useForm<FormValues>({
		values: {
			account_number: accountDetails?.at(0)?.bank_detail_account_number ?? '',
			bank_id: accountDetails?.at(0)?.bank_detail_bank_name ?? '',
			account_name: accountDetails?.at(0)?.bank_detail_account_name ?? '',
		},
		defaultValues: {
			account_number: '',
			bank_id: '',
			account_name: '',
		},
	})

	const values = useWatch({
		control,
	})

	const { data: banksData } = useGetBanksQuery()
	const banks =
		banksData?.data.map(bank => ({
			label: bank.bank_name,
			value: bank.bank_name,
		})) ?? []

	const verifyBankDetails = useVerifyBankDetailsMutation()
	/**
	 * If the user has entered a valid bank id and account number
	 * (i.e., the account number is 10 digits long), and the form
	 * is dirty, then call the verifyBankDetails mutation to verify
	 * the account number. If the mutation is successful, then set
	 * the account name to the account number returned by the
	 * mutation.
	 */
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (
			values.bank_id &&
			values.account_number &&
			values?.account_number?.length === 10 &&
			isDirty
		) {
			verifyBankDetails.mutate(
				{
					bank_id:
						banksData?.data.find(bank => bank.bank_name === values.bank_id)?.bank_id ??
						'',
					account_number: values.account_number,
				},
				{
					onSuccess: data => {
						setValue('account_name', data.data.account_name)
					},
				}
			)
		}
	}, [values.bank_id, values.account_number, isDirty])

	React.useEffect(() => {
		if (verifyBankDetails.isPending) {
			setValue('account_name', '')
		}
	}, [verifyBankDetails.isPending, setValue])

	const addBankDetails = useAddBankDetailsMutation()
	const onSaveAccountDetails = (data: FormValues) => {
		addBankDetails.mutate({
			bank_id: banksData?.data.find(bank => bank.bank_name === values.bank_id)?.bank_id ?? '',
			account_number: data.account_number,
		})
	}

	return (
		<View className='flex-1 bg-weak'>
			<PageHeader title='Bank Details' />

			{accountDetailsPending ? (
				<View className='flex-1 items-center gap-1 justify-center'>
					<Spinner color={colors.primary[300]} size='large' />
					{/* <Text className='text-sm text-primary-300'>
						Getting withdrawal history...
					</Text> */}
				</View>
			) : isError ? (
				<View className='mx-auto flex w-full max-w-96 flex-col items-center justify-center gap-2 p-4'>
					<Text variant='semibold'>Error fetching withdrawal history</Text>
					<Text className='text-sm text-neutral-400'>
						Please refresh the page to try again
					</Text>
				</View>
			) : (
				<>
					<KeyboardAwareScrollView contentContainerClassName='pb-safe-offset-16'>
						<View className='gap-3 p-6'>
							<View className='p-4 rounded-xl gap-5 bg-white'>
								<Select
									control={control}
									options={banks}
									label='Select Bank'
									name='bank_id'
									disabled={verifyBankDetails.isPending}
								/>
								<Input
									disabled={verifyBankDetails.isPending}
									control={control}
									name='account_number'
									label='Account Number'
									maxLength={10}
									keyboardType='number-pad'
								/>

								<Input
									control={control}
									name='account_name'
									label='Account Name'
									disabled={true}
									leftLabel={verifyBankDetails.isPending ? <Spinner /> : null}
								/>
							</View>
						</View>
					</KeyboardAwareScrollView>

					<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center'>
						<Button
							disabled={
								verifyBankDetails.isPending ||
								addBankDetails.isPending ||
								values.account_name === ''
							}
							onPress={handleSubmit(onSaveAccountDetails)}
							className='flex-1'>
							{addBankDetails.isPending ? <Spinner /> : 'Save Changes'}
						</Button>
					</View>
				</>
			)}
		</View>
	)
}

export default BankDetails
