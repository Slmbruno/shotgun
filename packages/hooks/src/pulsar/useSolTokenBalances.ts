import { useMemo } from "react"

import { BalanceType, WalletToken } from "@shotgun/types/pulsar"

import { BalancePositions } from "./useBalances"

const getSolTokenBalances = (tokens: WalletToken[]) => {
  const tokenBalances: BalancePositions = {}

  tokens.forEach(({ token, balance }) => {
    if (token.name !== "Solana") return

    const balanceId = token.id
    const amount = Number(balance)

    const price = token.latest_price

    tokenBalances[balanceId] = {
      type: BalanceType.DEPOSIT,
      tokenId: balanceId,
      amount,
      price,
    }
  })

  return Object.values(tokenBalances)
}

const useSolTokenBalances = (tokens: WalletToken[]) => {
  return useMemo(() => {
    let totalSolAmount = 0
    let totalSolValue = 0

    const tokenBalances = getSolTokenBalances(tokens)

    tokenBalances.forEach((bal) => {
      totalSolAmount += bal.amount
      totalSolValue += bal.amount * Number(bal.price)
    })

    return { totalSolAmount, totalSolValue }
  }, [tokens])
}

export default useSolTokenBalances
