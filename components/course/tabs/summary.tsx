import { QuizAlertSheet } from '@/components/sheets/quiz-alert'
import { convertSecondsToMinSec } from '@/lib/string'
import type { ChapterModuleProps, ChapterResp, SingleCourseResp } from '@/services/queries/types'
import { IconImage } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { List, type ListRenderItemInfo } from '@/ui/list'
import { RenderHTMLToNative } from '@/ui/render-html-to-native'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import * as React from 'react'
import { Pressable, TouchableOpacity } from 'react-native'
import { toast } from 'sonner-native'

const EMPTY_ARRAY: never[] = []
type ModuleInfo = SingleCourseResp['chapters'][number]['modules'][number]

type SummaryTabProps = {
	chapter: ChapterResp | null
	chapterProgress: number
	currentModuleId: string
	moduleList: ChapterModuleProps[]
	onSelectModule: (moduleId: string) => void
	currentChapterId: string
}

export const SummaryTab = ({
	chapter,
	chapterProgress,
	currentModuleId,
	moduleList,
	onSelectModule,
	currentChapterId,
}: SummaryTabProps) => {
	const [truncated, setTruncated] = React.useState(true)
	const modules = moduleList.sort((a, b) => a.sequence - b.sequence)
	const quizAlertRef = React.useRef<BottomSheetModal>(null)

	const handleSelectModule = (module: ChapterModuleProps) => {
		const moduleId = module.id
		const hasPreviousModule = module.sequence > 1
		const previousModule = moduleList[module.sequence - 2]
		const hasPreviousPassed = previousModule?.is_passed
		if (hasPreviousModule && (previousModule?.progress || 0) < 50) {
			toast.error('Please complete the previous module first', {
				description:
					"You can't proceed to the next module until you complete the previous one",
			})
			return
		}
		if (!hasPreviousPassed && chapterProgress < 50 && moduleId !== moduleList[0].id) {
			quizAlertRef.current?.present()
			return
		}
		onSelectModule(moduleId)
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ModuleInfo>) => {
			return (
				<Pressable
					// disabled={currentModuleId === item.id || !item.is_passed}
					onPress={() => handleSelectModule(item)}
					className={`p-4 gap-4 bg-white w-92vw mx-auto flex-row items-center ${
						currentModuleId === item.id
							? 'border-l-4 border-l-primary-300 border-b border-b-soft-200'
							: 'border-b border-b-soft-200'
					}`}>
					<View
						className={`size-8 rounded-md items-center justify-center ${
							item.is_completed || currentModuleId === item.id
								? 'bg-primary-50'
								: 'bg-weak'
						}`}>
						<IconImage
							source={require('@/assets/icons/play-circle.svg')}
							className='size-4'
							tintColor={
								item.is_completed || currentModuleId === item.id
									? '#6F42C1'
									: '#868C98'
							}
						/>
					</View>

					<View className='flex-1'>
						<Text
							numberOfLines={currentModuleId === item.id ? 2 : 1}
							ellipsizeMode='tail'
							className='text-soft capitalize text-sm'>
							{item.title}
						</Text>
						{currentModuleId === item.id ? (
							<View className='flex-row items-center gap-2'>
								<Text className='text-soft text-sm'>
									{item.video_array.length
										? `${convertSecondsToMinSec(
												item.video_array.at(0)?.duration ?? 0
										  )} min`
										: '--:--'}
								</Text>
								<Text className='text-soft text-xs'> - </Text>
								<Text className='text-soft text-xs'>{item.progress}% watched</Text>
							</View>
						) : null}
					</View>

					{item.is_passed ? (
						<IconImage
							source={require('@/assets/icons/tick-circle.svg')}
							className='ml-auto size-4'
						/>
					) : (
						<IconImage
							source={require('@/assets/icons/tick-circle-uncheck.svg')}
							className='ml-auto size-4'
						/>
					)}
				</Pressable>
			)
		},
		[currentModuleId]
	)

	return (
		<>
			<List
				data={modules}
				keyExtractor={item => item.id}
				renderItem={renderItem}
				extraData={currentModuleId}
				ListHeaderComponent={
					<>
						<View className='w-92vw flex-row items-center gap-4 mx-auto py-4'>
							<View className='w-full'>
								<RenderHTMLToNative
									truncate={truncated}
									html={chapter?.content?.trim() ?? ''}
								/>
								{chapter?.content && chapter?.content?.length > 250 ? (
									<TouchableOpacity
										className='ml-auto mt-2'
										onPress={() => setTruncated(!truncated)}>
										<Text className='text-sm text-primary-300'>
											{truncated ? 'Read More' : 'Read Less'}
										</Text>
									</TouchableOpacity>
								) : null}
							</View>
						</View>

						<View className='p-6 pt-6 gap-2 w-92vw mx-auto rounded-t-lg bg-white border-b border-b-soft-200'>
							<View className='flex-row items-center gap-4'>
								<View className='size-6 rounded bg-weak items-center justify-center'>
									<IconImage
										source={require('@/assets/icons/folder-video-line.svg')}
										className='size-4'
									/>
								</View>

								<View className='gap-1 flex-1'>
									<View className='flex-row items-center justify-between'>
										<Text
											variant='medium'
											className='text-sm text-sub capitalize'>
											{chapter?.name}
										</Text>

										<View className='flex-row items-center gap-2'>
											<View className='w-16 ml-auto h-[6] bg-[#EFEFEF] rounded-full'>
												<View
													style={{
														width: `${chapterProgress}%`,
													}}
													className='absolute top-0 z-10 left-0 h-[6] bg-primary-300 rounded-full'
												/>
											</View>
											<Text variant='semibold' className='text-sm'>
												{chapterProgress}%
											</Text>
										</View>
									</View>

									<View className='flex-row items-center gap-4'>
										<View className='flex-row items-center gap-2'>
											<IconImage
												source={require('@/assets/icons/file-text.svg')}
												className='size-4'
											/>
											<Text className='text-sm text-soft'>35 Resources</Text>
										</View>
										<View className='flex-row items-center gap-2'>
											<IconImage
												source={require('@/assets/icons/file-text.svg')}
												className='size-4'
											/>
											<Text className='text-sm text-soft'>
												{chapter?.no_of_quizes ?? 0} Quizzes
											</Text>
										</View>
									</View>
								</View>
							</View>
						</View>
					</>
				}
			/>

			<QuizAlertSheet
				ref={quizAlertRef}
				currentModuleId={currentModuleId}
				currentChapterId={currentChapterId}
			/>
		</>
	)
}
