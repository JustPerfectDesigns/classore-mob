import type { ApiResponse } from '@/services/api'
import type { PaginatedResponse } from '@/types'
import {
	type InfiniteData,
	type QueryKey,
	useInfiniteQuery as useInfiniteQueryOriginal,
} from '@tanstack/react-query'
import * as React from 'react'

type UseInfiniteDataProps<T> = {
	queryKey: QueryKey
	queryFn: () => Promise<ApiResponse<PaginatedResponse<T>>>
}

const isCloseToBottom = ({
	layoutMeasurement,
	contentOffset,
	contentSize,
}: {
	layoutMeasurement: { height: number; width: number }
	contentOffset: { y: number; x: number }
	contentSize: { height: number; width: number }
}) => {
	const paddingToBottom = 20 // Adjust this value as needed
	return (
		layoutMeasurement.height + contentOffset.y >=
		contentSize.height - paddingToBottom
	)
}

/**
 * A custom hook that provides infinite scrolling functionality for fetching paginated data.
 *
 * @template T - The type of data being fetched.
 *
 * @param {Object} config - The configuration object for the hook.
 * @param {QueryKey} config.queryKey - The query key that uniquely identifies the query.
 * @param {Function} config.queryFn - The function to fetch data for each page.
 *
 * @returns {Object} The hook's return values and functions:
 * - `data`: The fetched data.
 * - `status`: The status of the query (e.g., 'loading', 'success', 'error').
 * - `isFetching`: Boolean indicating if data is currently being fetched.
 * - `onEndReached`: Function to call when the end of the list is reached.
 * - `refetch`: Function to refetch the data.
 * - `isRefetching`: Boolean indicating if the data is currently being refetched.
 * - `isFetchingNextPage`: Boolean indicating if the next page is being fetched.
 */
export const useInfiniteQuery = <T extends object>({
	queryKey,
	queryFn,
}: UseInfiniteDataProps<T>) => {
	const {
		data,
		status,
		fetchNextPage,
		isFetching,
		hasNextPage,
		isFetchingNextPage,
		refetch,
		isRefetching,
		isPending,
		isError,
		isLoading,
	} = useInfiniteQueryOriginal({
		queryKey,
		queryFn,
		initialPageParam: 1,
		staleTime: 1000 * 60 * 60 * 4, // 4 hours
		getNextPageParam: (lastPage, _allPages, lastPageParam) => {
			if (lastPageParam < lastPage.data.meta.pageCount) {
				return lastPageParam + 1
			}

			return 0
		},
		getPreviousPageParam: (firstPage, _allPages, firstPageParam) => {
			if (firstPageParam > 1) {
				return firstPageParam - 1
			}
			return 0
		},
	})

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	const fetchMoreContent = React.useCallback(async () => {
		const { pages, pageParams } = data as InfiniteData<
			ApiResponse<PaginatedResponse<T>>
		>

		const lastPage = pages[pages.length - 1]
		const totalPages = lastPage.data.meta.pageCount

		const lastPageParam = pageParams[pageParams.length - 1] as number
		if (lastPageParam < totalPages && !isFetchingNextPage) {
			await fetchNextPage()
		}
	}, [hasNextPage, fetchNextPage, isFetchingNextPage])

	// const onEndReached = React.useCallback(
	// 	async ({ nativeEvent }: { nativeEvent: NativeScrollEvent }) => {
	// 		if (isCloseToBottom(nativeEvent)) {
	// 			fetchMoreContent()
	// 		}
	// 	},
	// 	[fetchMoreContent]
	// )

	const onEndReached = React.useCallback(() => {
		fetchMoreContent()
	}, [fetchMoreContent])

	return {
		data,
		status,
		isFetching,
		isPending,
		onEndReached,
		refetch,
		isRefetching,
		isFetchingNextPage,
		isError,
		isLoading,
	}
}
