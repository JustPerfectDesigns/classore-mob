import { Bundle } from "@/components/bundle";
import { PageHeader } from "@/components/page-header";
import { Search } from "@/components/shared/search";
import { BundleSkeleton } from "@/components/skeletons/bundle-skeleton";
import { PLACEHOLDER_DATA } from "@/constants/config";
import { useDebounce } from "@/hooks/use-debounce";
import {
	type ExamBundle,
	useGetExamBundlesInfiniteQuery,
} from "@/services/queries/school";
import { View } from "@/ui/lean-view";
import { List, type ListRenderItemInfo } from "@/ui/list";
import { Spinner } from "@/ui/spinner";
import { Text } from "@/ui/typography";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

type LocalSearchParams = {
	bundle: string;
	exam_id: string;
};
const ExamPage = () => {
	const [search, setSearch] = React.useState("");
	const debouncedValue = useDebounce(search, 500);

	const { bundle, exam_id } = useLocalSearchParams<LocalSearchParams>();
	const { data, isPending, isFetchingNextPage, onEndReached, status } =
		useGetExamBundlesInfiniteQuery({
			exam_id,
			search: debouncedValue,
		});
	const bundles = data?.pages.flatMap((page) => page.data.data) || [];

	const renderItem = React.useCallback(
		({ item }: ListRenderItemInfo<ExamBundle>) => (
			<View className="w-92vw mx-auto pt-5">
				<Bundle bundle={item} className="w-full" />
			</View>
		),
		[],
	);

	const renderSkeleton = React.useCallback(
		({ index }: ListRenderItemInfo<unknown>) => {
			// const is_last_child = index === placeholder.length - 1
			const is_first_child = index === 0;

			return (
				<View className={`px-4 pt-5 ${is_first_child ? "pt-7" : "pt-5"}`}>
					<BundleSkeleton className="w-full" />
				</View>
			);
		},
		[],
	);

	return (
		<View className='flex-1 bg-weak'>
			<PageHeader
				title={bundle}
				leftComponent={<Search value={search} setValue={setSearch} />}
			/>

			<List
				// @ts-expect-error
				data={isPending ? PLACEHOLDER_DATA : bundles}
				scrollEnabled={!isPending}
				onEndReached={onEndReached}
				onEndReachedThreshold={0.7}
				keyExtractor={(item, index) => String(index)}
				showsVerticalScrollIndicator={false}
				renderItem={isPending ? renderSkeleton : renderItem}
				contentContainerClassName='pb-safe-offset-16'
				ListFooterComponent={
					isFetchingNextPage ? (
						<Spinner className='pt-6' text='Fetching more...' />
					) : null
				}
				ListEmptyComponent={
					<Text className='pt-6 text-center text-gray-500'>No exams found</Text>
				}
			/>
		</View>
	)
};

export default ExamPage;
