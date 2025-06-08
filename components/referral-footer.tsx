import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { useGetProfileQuery } from '@/services/queries/profile'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { Pressable } from 'react-native'
import { toast } from 'sonner-native'

export const ReferralFooter = () => {
	const { data: profile } = useGetProfileQuery()
	const { copy, copied } = useCopyToClipboard()

	const onCopy = () => {
		copy(profile?.referral_code ?? '')
		toast.success('Referral code copied to clipboard')
	}

	return (
		<View className='py-5 px-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full'>
			<View className='w-92vw flex-row self-center justify-between items-center'>
				<View>
					<Text className='text-soft text-sm'>Referral Code</Text>
					<Text variant='semibold'>{profile?.referral_code}</Text>
				</View>

				<View className='flex-row items-center gap-4'>
					<Pressable className='flex-row gap-1 items-center py-2.5 px-4 rounded-full bg-weak'>
						<Text variant='medium' className='text-sub text-sm'>
							Share
						</Text>
						<IconImage
							source={require('@/assets/icons/share.svg')}
							className='size-5'
						/>
					</Pressable>

					<Pressable
						disabled={copied}
						onPress={onCopy}
						className='flex-row gap-1 items-center py-2.5 px-4 rounded-full bg-weak'>
						{copied ? (
							<Text variant='medium' className='text-sub text-sm'>
								Referral Copied
							</Text>
						) : (
							<>
								<Text variant='medium' className='text-sub text-sm'>
									Copy
								</Text>
								<IconImage
									source={require('@/assets/icons/copy.svg')}
									className='size-5'
								/>
							</>
						)}
					</Pressable>
				</View>
			</View>
		</View>
	)
}
