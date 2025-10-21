import React, { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import useClosableTokenAccountsQueries from "~/app/portfolio/_hooks/useClosableTokenAccountsQueries"
import useCloseTokenAccountsMutation from "~/app/portfolio/_hooks/useCloseTokenAccountsMutation"

import { Button } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TOKEN_ACCOUNT_SOLANA_SIZE } from "@shotgun/types/solana"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { confirmTransactionsToaster } from "~/app/utils/transactions"

const OPTIMISTIC_HIDE_KEY = "closeTokenAccounts_optimisticHide"
const OPTIMISTIC_DURATION_MS = 20 * 1000 // 20 seconds

type OptimisticState = {
  wallets: string[]
  timestamp: number
}

const setOptimisticHideState = (wallets: string[]) => {
  const state: OptimisticState = {
    wallets,
    timestamp: Date.now(),
  }
  localStorage.setItem(OPTIMISTIC_HIDE_KEY, JSON.stringify(state))
}

const getOptimisticHideState = (currentWallets: string[]): boolean => {
  try {
    const stored = localStorage.getItem(OPTIMISTIC_HIDE_KEY)

    if (!stored) return false

    const state = JSON.parse(stored) as OptimisticState
    const now = Date.now()

    // Check if the optimistic state has expired
    if (now - state.timestamp > OPTIMISTIC_DURATION_MS) {
      localStorage.removeItem(OPTIMISTIC_HIDE_KEY)
      return false
    }

    // Check if the wallets match (same set of wallets)
    const storedWallets = new Set(state.wallets)
    const currentWalletsSet = new Set(currentWallets)

    if (storedWallets.size !== currentWalletsSet.size) return false

    for (const wallet of currentWalletsSet) {
      if (!storedWallets.has(wallet)) return false
    }

    return true
  } catch {
    localStorage.removeItem(OPTIMISTIC_HIDE_KEY)
    return false
  }
}

type Props = {
  selectedWallets: string[]
}

const CloseAccountsButton = ({ selectedWallets }: Props) => {
  const [disabled, setDisabled] = useState(false)
  const [isOptimisticView, setIsOptimisticView] = useState(true)

  const authToken = useAccountStore((s) => s.authToken)

  const queries = useClosableTokenAccountsQueries(selectedWallets)
  const { mutateAsync: closeTokenAccounts } = useCloseTokenAccountsMutation()

  const numberOfAccounts = useMemo(() => {
    const closable: string[] = []

    for (const walletAccounts of Object.values(queries.data)) {
      closable.push(...walletAccounts)
    }

    return closable.length
  }, [queries])

  useEffect(() => {
    const shouldHide = getOptimisticHideState(selectedWallets)

    setIsOptimisticView(!shouldHide)

    if (!shouldHide) return

    // Set up a timer to check expiry and show button again

    const stored = localStorage.getItem(OPTIMISTIC_HIDE_KEY)

    if (!stored) return

    try {
      const state = JSON.parse(stored) as OptimisticState
      const remainingTime = OPTIMISTIC_DURATION_MS - (Date.now() - state.timestamp)

      if (remainingTime > 0) {
        const timeoutId = setTimeout(() => {
          const stillShouldHide = getOptimisticHideState(selectedWallets)

          if (!stillShouldHide) {
            setIsOptimisticView(true)
          }
        }, remainingTime)

        return () => clearTimeout(timeoutId)
      }
    } catch {
      localStorage.removeItem(OPTIMISTIC_HIDE_KEY)
      setIsOptimisticView(true)
    }
  }, [selectedWallets])

  const onClick = async () => {
    setDisabled(true)

    try {
      if (!authToken) return

      const closableTokenAccounts = Object.entries(queries.data)
      let hasAnySuccess = false
      let hasAnyFailure = false

      for (const [wallet, accounts] of closableTokenAccounts) {
        if (accounts.length === 0) continue

        const txns = await closeTokenAccounts(wallet)

        const res = await confirmTransactionsToaster(txns, {
          loadingToastText: "Closing token accounts...",
          failedToastText: "Failed to close token accounts",
          mixedToastText: "Failed to close some token accounts",
          successToastText: `Closed ${numberOfAccounts} token accounts`,
        })

        if (res) {
          hasAnySuccess = true
        } else {
          hasAnyFailure = true
        }
      }

      // Show custom error for partial failures
      if (hasAnySuccess && hasAnyFailure) {
        toast.error("Failed to close some accounts, try again in a few minutes")
      }

      // Optimistically hide button if there was any success
      if (hasAnySuccess) {
        setOptimisticHideState(selectedWallets)
        setIsOptimisticView(false)
      }

      if (!hasAnySuccess) {
        toast.error("Failed to close accounts, try again in a few minutes")
      }
    } finally {
      setDisabled(false)
    }
  }

  if (numberOfAccounts > 0 && isOptimisticView) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button disabled={disabled} onClick={onClick} className="h-8 lg:h-9">
            {disabled
              ? "Claiming..."
              : `Claim ${formatAmount(numberOfAccounts * TOKEN_ACCOUNT_SOLANA_SIZE)} SOL`}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>You have {numberOfAccounts} closable token accounts</p>
          <p>
            Closable token accounts are accounts with 0 balance that can be closed to get SOL back.
          </p>
        </TooltipContent>
      </Tooltip>
    )
  }
}

export default CloseAccountsButton
