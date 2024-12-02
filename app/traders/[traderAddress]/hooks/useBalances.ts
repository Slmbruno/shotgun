import { useMemo } from "react"

import { BalanceType, NFTBalanceType, WalletIntegration, WalletToken } from "../types"

export enum AdditionalBalanceStateType {
  NFT = "NFT",
}

export type BalanceStateType = BalanceType | NFTBalanceType | AdditionalBalanceStateType

export interface BalanceState {
  type: BalanceStateType
  tokenId: string
  amount: number
  price: string | null
  floorPrice?: number
}

type BalancePositions = { [key in string]: BalanceState }

export const getBalances = (tokens: WalletToken[], integrations: WalletIntegration[]) => {
  const tokenBalances: BalancePositions = {}
  const balances: BalancePositions = {}

  tokens.forEach((walletToken) => {
    const { token, balance } = walletToken

    const prevBalance = balances[token.id]

    if (!prevBalance) {
      const newBalance = {
        tokenId: token.id,
        type: BalanceType.DEPOSIT,
        amount: Number(balance),
        price: token.latest_price,
      }

      balances[token.id] = newBalance
      tokenBalances[token.id] = newBalance
      return
    }

    const newBalance = {
      ...prevBalance,
      amount: prevBalance.amount + Number(balance),
      price: token.latest_price,
    }

    balances[token.id] = newBalance
    tokenBalances[token.id] = newBalance
  })

  integrations.forEach((walletIntegration) => {
    const { integration, wallet } = walletIntegration

    const entryID = `${integration.integration_id}_${wallet.address}_${integration.position_id}`

    walletIntegration.balances.forEach((balanceEntry) => {
      const { token, balance, balance_type } = balanceEntry

      const balanceId = `${entryID}_${balance_type}_${token.id}`
      const prevBalance = balances[balanceId]

      if (!prevBalance) {
        balances[balanceId] = {
          type: balance_type,
          tokenId: token.id,
          amount: Number(balance),
          price: token.latest_price,
        }

        return
      }

      balances[balanceId] = {
        ...prevBalance,
        amount: prevBalance.amount + Number(balance),
        price: token.latest_price,
      }
    })

    walletIntegration.nft_balances.forEach((nftBalanceEntry) => {
      const { nft_collection, balance, balance_type } = nftBalanceEntry

      const balanceId = `${entryID}_${balance_type}_${nft_collection.token.id}`
      const prevBalance = balances[balanceId]

      if (!prevBalance) {
        balances[balanceId] = {
          type: balance_type,
          tokenId: nft_collection.token.id,
          amount: Number(balance),
          floorPrice: Number(nft_collection.floor_price),
          price: null,
        }

        return
      }

      balances[balanceId] = { ...prevBalance, amount: prevBalance.amount + Number(balance) }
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
    const { balances, tokenBalances } = getBalances(tokens, integrations)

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
