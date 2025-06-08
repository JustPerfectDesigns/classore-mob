import { PLACEHOLDER_DATA } from "@/constants/config";
import {
	type ExamBundle,
	useGetExamBundlesQuery,
} from "@/services/queries/school";
import { View } from "@/ui/lean-view";
import { List, type ListRenderItemInfo } from "@/ui/list";
import { router } from "expo-router";
import * as React from "react";
import { Bundle } from "./bundle";
import { SectionHeader } from "./section-header";
import { BundleSkeleton } from "./skeletons/bundle-skeleton";

export const ExplorePopularExams = () => {
	const { data: bundles, isPending } = useGetExamBundlesQuery({
		is_popular: true,
	});

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ExamBundle>) => (
			<Bundle bundle={item} key={item.examinationbundle_id} className='mr-4' />
		),
		[]
	)

	const renderSkeleton = React.useCallback(
		() => <BundleSkeleton className='mr-4 flex-1' />,
		[]
	)

	return (
		<View className='gap-4 flex-1 ios:pb-20'>
			<SectionHeader
				title='Explore Popular Exams'
				icon={require('@/assets/icons/layout-masonry.svg')}
				onPress={() => router.navigate('/dashboard/categories')}
			/>

			<List
				horizontal
				recycleItems
				className='h-[300]'
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : bundles}
				keyExtractor={(item, index) => String(index)}
				contentContainerClassName='px-5'
				renderItem={isPending ? renderSkeleton : renderItem}
				showsHorizontalScrollIndicator={false}
				scrollEnabled={!isPending}
			/>
		</View>
	)
};
