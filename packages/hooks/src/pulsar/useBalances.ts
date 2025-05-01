import { useMemo } from "react"

import { BalanceType, NFTBalanceType, WalletIntegration, WalletToken } from "@shotgun/types/pulsar"

export enum AdditionalBalanceStateType {
  NFT = "NFT",
}

export type BalanceStateType = BalanceType | NFTBalanceType | AdditionalBalanceStateType

export type BalancePositions = Record<string, BalanceState>

export interface BalanceState {
  type: BalanceStateType
  tokenId: string
  amount: number
  price: string | null
  floorPrice?: number
}

export const getPortfolioBalances = (tokens: WalletToken[], integrations: WalletIntegration[]) => {
  const tokenBalances: BalancePositions = {}
  const balances: BalancePositions = {}

  const addOrUpdateBalance = (
    key: string,
    balanceData: BalanceState,
    price: string | null,
    amount: number
  ) => {
    const existingBalance = balances[key]

    balances[key] = existingBalance
      ? { ...existingBalance, amount: existingBalance.amount + amount, price }
      : { ...balanceData, amount, price }
  }

  tokens.forEach(({ token, balance }) => {
    const balanceId = token.id
    const amount = Number(balance)

    addOrUpdateBalance(
      balanceId,
      { type: BalanceType.DEPOSIT, tokenId: balanceId, amount, price: token.latest_price },
      token.latest_price,
      amount
    )

    if (balances[balanceId]) {
      tokenBalances[balanceId] = balances[balanceId]
    }
  })

  integrations.forEach(({ integration, wallet, balances: intBalances, nft_balances }) => {
    const entryID = `${integration.integration_id}_${wallet.address}_${integration.position_id}`

    intBalances.forEach(({ token, balance, balance_type }) => {
      const balanceId = `${entryID}_${balance_type}_${token.id}`

      addOrUpdateBalance(
        balanceId,
        { type: balance_type, tokenId: token.id, amount: 0, price: token.latest_price },
        token.latest_price,
        Number(balance)
      )
    })

    nft_balances.forEach(({ nft_collection, balance, balance_type }) => {
      const balanceId = `${entryID}_${balance_type}_${nft_collection.token.id}`

      const baseBalance = {
        type: balance_type,
        tokenId: nft_collection.token.id,
        amount: 0,
        price: null,
        floorPrice: Number(nft_collection.floor_price),
      }

      addOrUpdateBalance(balanceId, baseBalance, null, Number(balance))
    })
  })

  return { balances: Object.values(balances), tokenBalances: Object.values(tokenBalances) }
}

const useBalances = (tokens: WalletToken[], integrations: WalletIntegration[]) => {
  return useMemo(() => {
    let totalBorrowed = 0
    let totalDeposit = 0
    let totalPendingRewards = 0
    let totalAirdrops = 0
    let totalNFTs = 0
    let totalTokens = 0
    const { balances, tokenBalances } = getPortfolioBalances(tokens, integrations)

    tokenBalances.forEach((bal) => {
      totalTokens += bal.amount * Number(bal.price)
    })

    balances.forEach((balance) => {
      const { type, amount, floorPrice } = balance

      let usdValue = amount * Number(balance.price)

      if (type in NFTBalanceType && floorPrice) {
        usdValue = usdValue * floorPrice
      }

      if (
        type === BalanceType.DEPOSIT ||
        type === BalanceType.DEPOSIT_COLLATERAL ||
        type === NFTBalanceType.DEPOSIT_NFT ||
        type === NFTBalanceType.DEPOSIT_COLLATERAL_NFT ||
        type === BalanceType.LOCKED ||
        type === NFTBalanceType.LOCKED_NFT ||
        type === BalanceType.LEVERAGE_POSITION ||
        type === NFTBalanceType.LEVERAGE_POSITION_NFT ||
        type === BalanceType.OPEN_ORDER ||
        type === BalanceType.FILLED_ORDER ||
        type === BalanceType.PENDING_REWARD_LOCKED ||
        type === NFTBalanceType.PENDING_REWARD_LOCKED_NFT
      ) {
        totalDeposit += usdValue
      } else if (type === BalanceType.BORROW || type === NFTBalanceType.BORROW_NFT) {
        totalBorrowed += usdValue
      } else if (
        type === BalanceType.PENDING_REWARD ||
        type === NFTBalanceType.PENDING_REWARD_NFT
      ) {
        totalPendingRewards += usdValue
      } else if (type === BalanceType.AIRDROP) {
        totalAirdrops += usdValue
      } else if (type === AdditionalBalanceStateType.NFT) {
        totalNFTs += usdValue
      }
    })

    const totalAssets =
      totalDeposit + totalPendingRewards + totalAirdrops + totalNFTs - totalBorrowed

    return { totalAssets, totalTokens }
  }, [integrations, tokens])
}

export default useBalances
