import type { ChapterModuleProps } from '@/services/queries/types'
import { IconImage, Image } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Text } from '@/ui/typography'
import { captureError } from '@/utils/crash-reporting'
import { Directory, File, Paths } from 'expo-file-system/next'
import * as React from 'react'
import { Pressable } from 'react-native'
import { toast } from 'sonner-native'

const file_extensions = {
	pdf: require('@/assets/icons/file-pdf-line.svg'),
	ppt: require('@/assets/icons/file-ppt-line.svg'),
	doc: require('@/assets/icons/file-word-line.svg'),
	docx: require('@/assets/icons/file-word-line.svg'),
	txt: require('@/assets/icons/file-text.svg'),
	xls: require('@/assets/icons/file-excel-line.svg'),
	xlsx: require('@/assets/icons/file-excel-line.svg'),
	jpg: require('@/assets/icons/file-image-line.svg'),
	png: require('@/assets/icons/file-image-line.svg'),
	default: require('@/assets/icons/file-line.svg'),
}

const getIconName = (fileName: string) => {
	const extension = fileName.split('.').pop() || 'default'

	return (
		file_extensions[extension.toLowerCase() as keyof typeof file_extensions] ||
		file_extensions.default
	)
}

type ResourcesTabProps = {
	currentModule: ChapterModuleProps | null
}

export const ResourcesTab = ({ currentModule }: ResourcesTabProps) => {
	const [loading, setLoading] = React.useState(false)

	const downloadFile = async (url: string) => {
		setLoading(true)
		const destination = new Directory(Paths.document)
		try {
			if (!destination.exists) {
				destination.create()
			}

			await File.downloadFileAsync(url, destination)
		} catch (error) {
			setLoading(false)
			toast.error('Error downloading file, please try again later')
			captureError({
				error,
				type: 'HANDLED',
				name: 'Error downloading file',
			})
		} finally {
			setLoading(false)
		}
	}

	return (
		<View className='p-4 justify-between'>
			<View className='flex-row items-center border-b border-b-soft-200 rounded-t-lg bg-white p-4 gap-4'>
				<View className='size-10 rounded-md bg-weak items-center justify-center'>
					<IconImage
						source={require('@/assets/icons/folders-line.svg')}
						className='size-5'
					/>
				</View>

				<View className='flex-1'>
					<Text variant='medium' className='text-main'>
						Resources
					</Text>
					<Text className='text-sm text-soft'>
						Kindly note that all resources provided here are for learning purposes only
					</Text>
				</View>
			</View>

			<View className='rounded-b-lg bg-white gap-4 p-4'>
				{currentModule?.attachments.length ? (
					currentModule?.attachments.map((resource, index) => (
						<View key={resource} className='flex-row items-center gap-2'>
							<View className='size-8 rounded bg-weak items-center justify-center'>
								<Image source={getIconName(resource)} className='size-4' />
							</View>

							<Text
								numberOfLines={1}
								ellipsizeMode='tail'
								className='text-sm text-soft'>
								Anonymous
							</Text>

							<Pressable
								onPress={() => downloadFile(resource)}
								accessibilityLabel='download'
								className='ml-auto'>
								<IconImage
									source={require('@/assets/icons/download-line.svg')}
									className='size-4'
								/>
							</Pressable>
						</View>
					))
				) : (
					<Text className='text-sm text-center text-soft'>No resource(s) found</Text>
				)}
			</View>
		</View>
	)
}
