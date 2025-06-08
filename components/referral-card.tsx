import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { useGetProfileQuery } from '@/services/queries/profile'
import { Button } from '@/ui/button'
import { Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { toast } from 'sonner-native'
import { GradientRenderer } from './gradient-renderer'

export const ReferralCard = () => {
	const { data } = useGetProfileQuery()
	const { copy, copied } = useCopyToClipboard()

	const onCopy = () => {
		copy(data?.referral_code ?? '')
		toast.success('Referral code copied to clipboard')
	}

	return (
		<GradientRenderer
			cssGradients={[
				'linear-gradient(270deg, rgba(252, 215, 193, 0.2) 0%, #FFFFFF 83.66%)',
			]}
			className='p-4 rounded-lg justify-center items-center border border-soft-200 gap-2'>
			<View className='size-8 rounded-full bg-white items-center justify-center'>
				<Image
					source={require('@/assets/icons/user-add-fill.svg')}
					className='size-5'
				/>
			</View>

			<Text variant='medium' className='text-sm text-main'>
				Invite a Friend
			</Text>
			<Text className='text-sub text-xs'>
				Earn points from inviting a friend 🥳
			</Text>

			<Button onPress={onCopy} className='w-full py-2 bg-main mt-2'>
				{copied ? 'Referral Copied' : 'Copy Referral Code'}
			</Button>
		</GradientRenderer>
	)
}