import { BundleCourses } from '@/components/course/bundle-courses'
import { ErrorScreen } from '@/components/error-screen'
import { GradientRenderer } from '@/components/gradient-renderer'
import { ReadMoreReadLess } from '@/components/readmore-readless'
import { Reviews } from '@/components/reviews'
import { AddMoreCoursesSheet } from '@/components/sheets/add-more-courses'
import { RenewPlanSheet } from '@/components/sheets/renew-plan'
import { IS_IOS } from '@/constants/platform'
import { formatCurrency, formatNumber } from '@/lib/number'
import { capitalize } from '@/lib/string'
import { useGetProfileQuery } from '@/services/queries/profile'
import { useGetSingleExamBundleQuery } from '@/services/queries/school'
import { colors } from '@/theme/colors'
import { Button } from '@/ui/button'
import { IconImage, ImageBackground } from '@/ui/image'
import { View } from '@/ui/lean-view'
import { Spinner } from '@/ui/spinner'
import { Text } from '@/ui/typography'
import type { BottomSheetModal } from '@gorhom/bottom-sheet'
import { useLocalSearchParams, useRouter } from 'expo-router'
import * as React from 'react'
import { Alert, Pressable, RefreshControl, ScrollView, Share } from 'react-native'
import { SystemBars } from 'react-native-edge-to-edge'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const ExamDetailsPage = () => {
	const { top } = useSafeAreaInsets()
	const [refreshing, setRefreshing] = React.useState(false)

	const router = useRouter()
	const { slug: exam_bundle_id } = useLocalSearchParams<{ slug: string }>()
	const sheetRef = React.useRef<BottomSheetModal>(null)
	const renewSheetRef = React.useRef<BottomSheetModal>(null)

	const { data: profile } = useGetProfileQuery()
	const { data, isPending, isError, refetch } = useGetSingleExamBundleQuery({
		exam_id: exam_bundle_id,
	})

	const bundle = profile?.time_line.find(item => item.exam_bundle_details.id === exam_bundle_id)

	const openRenewSheet = () => renewSheetRef.current?.present()

	const onShare = async () => {
		try {
			await Share.share({
				message: `Prepare and practice effectively for your ${capitalize(
					data?.name ?? ''
				)} Exam with Classore. Access comprehensive study materials and expert guidance to excel in your exams.`,
				title: `${capitalize(data?.name ?? '')} Exam Prep Bundle`,
			})
		} catch (error: unknown) {
			Alert.alert((error as Error).message)
		}
	}

	const onRefresh = React.useCallback(async () => {
		setRefreshing(true)

		await refetch()

		setTimeout(() => {
			setRefreshing(false)
		}, 2000)
	}, [refetch])

	const enrollNow = () => {
		router.navigate({
			pathname: '/dashboard/categories/[bundle]/pick-focus',
			params: {
				bundle: data?.name ?? '',
				id: data?.id,
				exam_id: data?.examination.id,
			},
		})
	}

	if (isPending) {
		return (
			<View className='bg-weak flex-1 py-safe justify-center items-center'>
				<Spinner
					color={colors.primary[300]}
					className='flex-col gap-1.5'
					text='Getting exam details...'
				/>
			</View>
		)
	}

	if (isError) {
		return (
			<ErrorScreen
				hasFooter
				onRetry={async () => {
					try {
						setRefreshing(true)
						await refetch()
					} catch (error) {
					} finally {
						setRefreshing(false)
					}
				}}
			/>
		)
	}

	return (
		<>
			<SystemBars style={isPending ? 'dark' : 'light'} />

			<View className='flex-1 bg-weak'>
				<ScrollView
					showsVerticalScrollIndicator={false}
					refreshControl={
						<RefreshControl
							refreshing={refreshing}
							onRefresh={onRefresh}
							tintColor={colors.primary[300]}
							progressBackgroundColor='white'
							progressViewOffset={IS_IOS ? top : 0}
						/>
					}
					contentContainerClassName={`pb-safe-offset-24 ${
						refreshing ? 'pt-safe-offset-10' : ''
					}`}>
					<ImageBackground
						source={
							data.banner
								? { uri: data.banner }
								: require('@/assets/images/exams-001.jpg')
						}
						className='w-full h-96 bg-primary-300 pt-safe'>
						<GradientRenderer
							cssGradients={[
								'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0, 0, 0, 0.95) 72.99%)',
							]}
							className='w-full h-96 absolute top-0 opacity-50 pt-safe'
						/>

						{/* header */}
						<View className='flex-row items-center gap-4 p-5'>
							<Pressable
								hitSlop={12}
								accessibilityLabel='Go back'
								onPress={() => router.back()}
								className='items-center justify-center bg-[rgba(32,35,45,0.24)] rounded-lg self-start gap-3 size-10'>
								<IconImage
									source={require('@/assets/icons/chevron-left.svg')}
									className='size-3'
									tintColor='#fff'
								/>
							</Pressable>

							<Text variant='medium' className='flex-1 self-center text-white'>
								Prep Details
							</Text>

							<Pressable
								hitSlop={12}
								accessibilityLabel='Share exam bundle'
								onPress={onShare}
								className='items-center justify-center bg-[rgba(32,35,45,0.24)] rounded-full self-start gap-3 size-10'>
								<IconImage
									source={require('@/assets/icons/share-02.svg')}
									className='size-5'
									tintColor='#fff'
								/>
							</Pressable>
						</View>

						<View className='p-5 mt-auto gap-2.5'>
							<View className='gap-1'>
								<Text className='text-xs uppercase tracking-widest text-weak'>
									{data.examination.name}
								</Text>
								<Text variant='bold' className='text-2xl capitalize text-white'>
									{data.name} Exam Prep Bundle
								</Text>
							</View>
							<View className='flex-row items-center gap-5'>
								<View className='flex-row items-center gap-1'>
									<IconImage
										source={require('@/assets/icons/star.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-white'>
										{data.rating} ({formatNumber(data.raters)})
									</Text>
								</View>

								<View className='flex-row items-center gap-1'>
									<IconImage
										source={require('@/assets/icons/user-line.svg')}
										className='size-5'
										tintColor='#fff'
									/>
									<Text className='text-sm text-white'>
										{formatNumber(data.enrolled)} Enrolled
									</Text>
								</View>
							</View>
						</View>
					</ImageBackground>

					<View className='p-5 gap-1.5'>
						<Text>Summary</Text>
						<ReadMoreReadLess text={capitalize(data.description)} />
					</View>

					<View className='px-5 pb-5 gap-1.5'>
						<Text>Subjects Included</Text>

						<View className='flex-row items-center flex-wrap gap-3'>
							<View className='flex-row gap-2 py-2 px-4 rounded-lg bg-white'>
								<IconImage
									source={require('@/assets/icons/pencil-ruler-2-line.svg')}
									className='size-5'
									tintColor='#868C98'
								/>

								<Text className='text-sm text-soft'>Science</Text>
							</View>
							<View className='flex-row gap-2 py-2 px-4 rounded-lg bg-white'>
								<IconImage
									source={require('@/assets/icons/paint-line.svg')}
									className='size-5'
									tintColor='#868C98'
								/>

								<Text className='text-sm text-soft'>Art</Text>
							</View>
							<View className='flex-row gap-2 py-2 px-4 rounded-lg bg-white'>
								<IconImage
									source={require('@/assets/icons/pie-chart-line.svg')}
									className='size-5'
									tintColor='#868C98'
								/>

								<Text className='text-sm text-soft'>Commercial</Text>
							</View>
						</View>
					</View>

					<Reviews bundle_name={data?.name} bundle_id={data.id} reviews={data.reviews} />

					<View className='p-4 bg-white gap-6 rounded-lg mx-5'>
						<View className='gap-1'>
							<Text variant='medium'>Bundle Includes:</Text>

							<View className='bg-weak p-4 gap-4 rounded-md'>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/play-circle.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>
										35hrs on Demand Pre-recorded Videos
									</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/folder.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>
										{data.number_of_subjects} Subjects from all departments
									</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/file-text.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>
										{data.average_downloadable_materials ?? 0} Downloadable
										Material Per Subject
									</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/quote-text.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>
										Interactive Quizzes and Practice Tests
									</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/device-line.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>
										Access on web and Mobile App
									</Text>
								</View>
								<View className='flex-row items-center gap-2'>
									<IconImage
										source={require('@/assets/icons/base-station-fill.svg')}
										className='size-5'
									/>
									<Text className='text-sm text-soft'>Full Time Access</Text>
								</View>
							</View>
						</View>

						<BundleCourses subjects={data.subjects} />
					</View>
				</ScrollView>

				<View className='p-5 pb-safe-offset-1 gap-5 bg-white absolute bottom-0 border-t border-t-soft-200 w-full flex-row items-center justify-between'>
					{data.is_bought ? (
						bundle?.status === 'EXPIRED' ? (
							<>
								<View className='bg-red-100 py-1.5 px-4 rounded-full'>
									<Text className='text-sm text-red-600'>Plan Expired</Text>
								</View>

								<Button onPress={openRenewSheet} className='flex-1'>
									Renew Plan
								</Button>
							</>
						) : (
							<>
								{data.allow_extra_subjects === 'YES' ? (
									<Button
										variant='ghost'
										className='flex-1'
										onPress={() => sheetRef?.current?.present()}
										textClassName='font-geist-medium'>
										Add More Subject
									</Button>
								) : null}
								<Button
									onPress={() =>
										router.navigate({
											pathname: '/dashboard/my-courses/[course]',
											params: {
												course: `${data.name}`,
												bundle_id: data.id,
											},
										})
									}
									className='flex-1'>
									Continue Learning
								</Button>
							</>
						)
					) : (
						<>
							<View className='flex-row items-center gap-1'>
								<Text variant='bold' className='text-xl'>
									{formatCurrency(data.amount ?? 0)}
								</Text>
								<Text className='text-xs text-soft'>/month</Text>
							</View>

							<Button
								onPress={enrollNow}
								disabled={data.subjects.length === 0}
								className='flex-1'>
								Enroll Now
							</Button>
						</>
					)}
				</View>
			</View>

			<AddMoreCoursesSheet ref={sheetRef} />
			<RenewPlanSheet ref={renewSheetRef} bundle={bundle} />
		</>
	)
}

export default ExamDetailsPage
