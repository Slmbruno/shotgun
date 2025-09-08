import { useEffect, useMemo, useRef, useState } from "react"

import { useMultipleUserTokenTransactionsQuery } from "@shotgun/hooks/account"
import { APIWalletTradeWithTokenAddress } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import { Wallet } from "@shotgun/types/account"

type WalletPaginationState = {
  cursor?: string
  hasNextPage: boolean
  reachedTimeframe: boolean
  isComplete: boolean
  fetchCount: number
}

type Timeframe = {
  from: number
  to: number
}

const FETCH_LIMIT = 4

const usePaginatedUserTokenTransactions = (
  baseUrl: string,
  wallets: Wallet[],
  tokenAddress: string,
  timeframe: Timeframe | null,
  addUserTransactions: (txs: APIWalletTradeWithTokenAddress[]) => void
) => {
  const [hasInitialized, setHasInitialized] = useState(false)
  const [paginationState, setPaginationState] = useState<Map<string, WalletPaginationState>>(
    new Map()
  )

  const currentTimeframeRef = useRef<Timeframe | null>(null)

  const allWalletsComplete = useMemo(
    () => wallets.every((wallet) => paginationState.get(wallet.address)?.isComplete === true),
    [wallets, paginationState]
  )

  const activeQueries = useMemo(
    () =>
      wallets
        .filter((wallet) => {
          const state = paginationState.get(wallet.address)

          return (
            state &&
            !state.isComplete &&
            !state.reachedTimeframe &&
            state.hasNextPage &&
            state.fetchCount < 4
          )
        })
        .map((wallet) => ({
          address: wallet.address,
          tokenAddress,
          cursor: paginationState.get(wallet.address)?.cursor,
        })),
    [wallets, tokenAddress, paginationState]
  )

  const shouldRunQueries = activeQueries.length > 0 && timeframe !== null

  const { data: queryResults, pending } = useMultipleUserTokenTransactionsQuery(
    baseUrl,
    shouldRunQueries ? activeQueries : []
  )

  useEffect(() => {
    if (wallets.length > 0) {
      const newPaginationState = new Map<string, WalletPaginationState>()

      wallets.forEach((wallet) => {
        newPaginationState.set(wallet.address, {
          hasNextPage: true,
          reachedTimeframe: false,
          isComplete: false,
          fetchCount: 0,
        })
      })

      setPaginationState(newPaginationState)
      setHasInitialized(false)
    }
  }, [wallets, tokenAddress])

  useEffect(() => {
    currentTimeframeRef.current = timeframe
  }, [timeframe])

  useEffect(() => {
    if (!timeframe || Object.keys(queryResults).length === 0) return

    const newTransactions: APIWalletTradeWithTokenAddress[] = []
    const paginationUpdates = new Map<string, WalletPaginationState>()

    Object.entries(queryResults).forEach(([walletAddress, result]) => {
      const { trades, next_cursor, has_next_page } = result

      const currentState = paginationState.get(walletAddress)

      if (!currentState) return

      newTransactions.push(...trades)

      const oldestTransaction = trades[trades.length - 1]
      const hasReachedTimeframe = oldestTransaction && oldestTransaction.time < timeframe.from

      const newFetchCount = currentState.fetchCount + 1
      const reachedFetchLimit = newFetchCount >= FETCH_LIMIT

      paginationUpdates.set(walletAddress, {
        cursor: next_cursor || undefined,
        hasNextPage: has_next_page,
        reachedTimeframe: !!hasReachedTimeframe,
        isComplete: !has_next_page || !!hasReachedTimeframe || reachedFetchLimit,
        fetchCount: newFetchCount,
      })
    })

    setPaginationState((prevState) => {
      const newPaginationState = new Map(prevState)

      paginationUpdates.forEach((update, walletAddress) =>
        newPaginationState.set(walletAddress, update)
      )

      return newPaginationState
    })

    if (newTransactions.length > 0) {
      addUserTransactions(newTransactions)
    }

    if (!hasInitialized) {
      setHasInitialized(true)
    }
  }, [queryResults, timeframe, addUserTransactions, hasInitialized, paginationState])

  return {
    isLoading: pending,
    isComplete: allWalletsComplete && hasInitialized,
    paginationState: Object.fromEntries(paginationState),
  }
}

export default usePaginatedUserTokenTransactions
