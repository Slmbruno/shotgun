import { useEffect, useMemo, useRef, useState } from "react"

import { UserTradeForChart, Wallet } from "@shotgun/types/account"
import { useAccountStore } from "@shotgun/zustand"

import useMultipleUserTokenTransactionsQuery from "./useMultipleUserTokenTransactionsQuery"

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
  timeframe: Timeframe | null
) => {
  const addUserTransactions = useAccountStore((s) => s.actions.addUserTransactions)

  const [paginationState, setPaginationState] = useState<Map<string, WalletPaginationState>>(
    new Map()
  )
  const [hasInitialized, setHasInitialized] = useState(false)
  const currentTimeframeRef = useRef<Timeframe | null>(null)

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
    if (!timeframe || Object.keys(queryResults).length === 0) {
      return
    }
    const newTransactions: UserTradeForChart[] = []
    const paginationUpdates = new Map<string, WalletPaginationState>()

    Object.entries(queryResults).forEach(([walletAddress, result]) => {
      const { transactions, nextCursor, hasNextPage } = result
      const currentState = paginationState.get(walletAddress)
      if (!currentState) return
      newTransactions.push(...transactions)
      const oldestTransaction = transactions[transactions.length - 1]
      const reachedTimeframe = oldestTransaction && oldestTransaction.time < timeframe.from
      const newFetchCount = currentState.fetchCount + 1
      const reachedFetchLimit = newFetchCount >= FETCH_LIMIT
      paginationUpdates.set(walletAddress, {
        cursor: nextCursor || undefined,
        hasNextPage,
        reachedTimeframe: !!reachedTimeframe,
        isComplete: !hasNextPage || !!reachedTimeframe || reachedFetchLimit,
        fetchCount: newFetchCount,
      })
    })

    setPaginationState((prevState) => {
      const newPaginationState = new Map(prevState)
      paginationUpdates.forEach((update, walletAddress) => {
        newPaginationState.set(walletAddress, update)
      })
      return newPaginationState
    })

    if (newTransactions.length > 0) {
      addUserTransactions(newTransactions)
    }
    if (!hasInitialized) {
      setHasInitialized(true)
    }
  }, [queryResults, timeframe, addUserTransactions, hasInitialized, paginationState])

  const allWalletsComplete = useMemo(
    () =>
      wallets.every((wallet) => {
        const state = paginationState.get(wallet.address)
        return state?.isComplete === true
      }),
    [wallets, paginationState]
  )

  return {
    isLoading: pending,
    isComplete: allWalletsComplete && hasInitialized,
    paginationState: Object.fromEntries(paginationState),
  }
}

export default usePaginatedUserTokenTransactions
