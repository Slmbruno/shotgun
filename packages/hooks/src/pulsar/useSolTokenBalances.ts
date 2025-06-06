import { useMemo } from "react"

import { ChainKeys } from "@shotgun/types/chains"
import { BalanceType, WalletToken } from "@shotgun/types/pulsar"

import { BalancePositions } from "./useBalances"
import usePulsarApi from "./usePulsarApi"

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

const useSolTokenBalances = (apiUrl: string, authToken: string, walletAddress: string) => {
  const { data } = usePulsarApi(apiUrl, walletAddress, [ChainKeys.SOLANA], authToken)

  return useMemo(() => {
    let totalSolAmount = 0
    let totalSolValue = 0

    const tokenBalances = getSolTokenBalances(data.tokens.stats)

    tokenBalances.forEach((bal) => {
      totalSolAmount += bal.amount
      totalSolValue += bal.amount * Number(bal.price)
    })

    return { totalSolAmount, totalSolValue }
  }, [data])
}

export default useSolTokenBalances
