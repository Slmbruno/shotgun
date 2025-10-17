import { useEffect, useMemo, useRef, useState } from "react"

import { useMultipleUserTokenTransactionsQuery } from "@shotgun/hooks/account"

import useWalletDataClient from "../_components/useWalletData"

import { SpotTransaction } from "@shotgun/types/spot"

import { solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"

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

const usePaginatedUserTokenTransactions = (tokenAddress: string, timeframe: Timeframe | null) => {
  const [hasInitialized, setHasInitialized] = useState(false)
  const [paginationState, setPaginationState] = useState<Map<string, WalletPaginationState>>(
    new Map()
  )

  const { spotWallets } = useWalletDataClient()
  const { addUserTransactions, addUserTxToTransactions } = useSpotTradingStore((s) => s.actions)

  const currentTimeframeRef = useRef<Timeframe | null>(null)

  const currentToken = useSpotTradingStore((s) => s.currentTokenAddress)
  const allWalletsComplete = useMemo(
    () => spotWallets.every((wallet) => paginationState.get(wallet.address)?.isComplete === true),
    [spotWallets, paginationState]
  )

  const activeQueries = useMemo(
    () =>
      spotWallets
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
    [spotWallets, tokenAddress, paginationState]
  )

  const shouldRunQueries = activeQueries.length > 0 && timeframe !== null

  const { data: queryResults, pending } = useMultipleUserTokenTransactionsQuery(
    solanaApiBaseUrl,
    shouldRunQueries ? activeQueries : []
  )

  useEffect(() => {
    if (spotWallets.length > 0) {
      const newPaginationState = new Map<string, WalletPaginationState>()

      spotWallets.forEach((wallet) => {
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
  }, [spotWallets, tokenAddress])

  useEffect(() => {
    currentTimeframeRef.current = timeframe
  }, [timeframe])

  useEffect(() => {
    const transactions = useSpotTradingStore.getState().transactions

    if (!timeframe || transactions.length === 0 || Object.keys(queryResults).length === 0) return

    const newTransactions: SpotTransaction[] = []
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

    // Inject user transactions into Pool Trades

    const lastTx = transactions[transactions.length - 1]
    const lastTxTime = lastTx?.time

    for (const tx of newTransactions) {
      if (tx.token_address !== currentToken) continue

      const existingTx = transactions.find((t) => t.tx === tx.tx)

      if (!existingTx && tx.time > (lastTxTime ?? 0)) {
        addUserTxToTransactions(tx)
      }
    }

    if (!hasInitialized) {
      setHasInitialized(true)
    }
  }, [
    queryResults,
    timeframe,
    addUserTransactions,
    hasInitialized,
    paginationState,
    currentToken,
    addUserTxToTransactions,
  ])

  return {
    isLoading: pending,
    isComplete: allWalletsComplete && hasInitialized,
    paginationState: Object.fromEntries(paginationState),
  }
}

export default usePaginatedUserTokenTransactions
