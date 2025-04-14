import { useCallback, useEffect, useRef } from "react"

type Options = {
  fetchNextPage: () => Promise<unknown>
  isFetching: boolean
  threshold?: number
}

const useInfiniteScroll = ({ fetchNextPage, isFetching, threshold = 300 }: Options) => {
  const containerRef = useRef<HTMLDivElement>(null)

  const fetchMoreOnBottomReached = useCallback(
    (containerRefElement?: HTMLDivElement | null) => {
      if (containerRefElement) {
        const { scrollHeight, scrollTop, clientHeight } = containerRefElement

        //once the user has scrolled within threshold of the bottom of the table, fetch more data if we can
        if (scrollHeight - scrollTop - clientHeight < threshold && !isFetching) {
          void fetchNextPage()
        }
      }
    },
    [fetchNextPage, isFetching, threshold]
  )

  //a check on mount and after a fetch to see if the table is already scrolled to the bottom and immediately needs to fetch more data
  useEffect(() => {
    fetchMoreOnBottomReached(containerRef.current)
  }, [fetchMoreOnBottomReached])

  return {
    containerRef,
    onScroll: (e: React.UIEvent<HTMLDivElement>) => fetchMoreOnBottomReached(e.currentTarget),
  }
}

export default useInfiniteScroll
