import { useMemo } from "react"

import { ChainKeys } from "../constants"
import {
  BalanceType,
  IntegrationType,
  NFTBalanceType,
  Token,
  WalletChain,
  WalletIntegration,
  WalletToken,
} from "../types"
import { BalanceStateType } from "./useBalances"

export interface Allocation {
  id: string
  label: string
  denom: string
  value: number
  amount: number
  image: string
  chains: ChainKeys[]
  type: IntegrationType | "TOKEN"
}

export interface AllocationState {
  tokens: Allocation[]
  totalValue: number
}

function isPositiveType(type: BalanceStateType) {
  return (
    type === BalanceType.DEPOSIT ||
    type === NFTBalanceType.DEPOSIT_NFT ||
    type === BalanceType.DEPOSIT_COLLATERAL ||
    type === NFTBalanceType.DEPOSIT_COLLATERAL_NFT ||
    type === BalanceType.LOCKED ||
    type === NFTBalanceType.LOCKED_NFT ||
    type === BalanceType.AIRDROP ||
    type === BalanceType.LEVERAGE_POSITION ||
    type === NFTBalanceType.LEVERAGE_POSITION_NFT ||
    type === BalanceType.OPEN_ORDER ||
    type === BalanceType.FILLED_ORDER
  )
}

const useAllocation = (walletTokens: WalletToken[], integrationsArray: WalletIntegration[]) => {
  return useMemo(
    /* <AllocationState> */ () => {
      let totalValue = 0

      const tokens: { [key in string]: Allocation } = {}

      const processToken = (
        type: IntegrationType | "TOKEN",
        token: Token,
        balance: string,
        usd_value: string,
        wallet: WalletChain,
        floorPrice?: string
      ) => {
        const tokenId = token.id

        let usdValue = Number(usd_value)

        if (floorPrice) {
          usdValue = usdValue * Number(floorPrice)
        }

        if (tokenId in tokens) {
          const updatedChains = tokens[tokenId].chains.includes(wallet.chain)
            ? tokens[tokenId].chains
            : [...tokens[tokenId].chains, wallet.chain]

          tokens[tokenId] = {
            ...tokens[tokenId],
            value: tokens[tokenId].value + usdValue,
            amount: tokens[tokenId].amount + Number(balance),
            chains: updatedChains,
          }
        } else {
          tokens[tokenId] = {
            type,
            denom: token.denom,
            value: usdValue,
            amount: Number(balance),
            chains: [wallet.chain],
            id: tokenId,
            label: token.denom,
            image: token.image,
          }
        }

        totalValue += usdValue
      }

      walletTokens.forEach((walletToken) => {
        const { token, balance, wallet, usd_value } = walletToken

        processToken("TOKEN", token, balance, usd_value, wallet)
      })

      integrationsArray.forEach((walletIntegration) => {
        const { wallet, balances, nft_balances, integration } = walletIntegration

        balances.forEach((balanceEntry) => {
          const { token, balance, balance_type, usd_value } = balanceEntry

          if (!isPositiveType(balance_type)) return

          processToken(integration.type, token, balance, usd_value, wallet)
        })

        nft_balances.forEach((balanceEntry) => {
          const { balance, balance_type, usd_value, nft_collection } = balanceEntry
          const { token, floor_price } = nft_collection

          if (!isPositiveType(balance_type)) return

          processToken(integration.type, token, balance, usd_value, wallet, floor_price)
        })
      })

      const tokenAllocationSorted = Object.values(tokens).sort(
        (a, b) => (b.value / totalValue) * 100 - (a.value / totalValue) * 100
      )

      const mappedEntries = tokenAllocationSorted
        .sort((a, b) => b.value - a.value)
        .map((entry) => ({
          ...entry,
          x: entry.amount,
          y: entry.value,
          label: entry.denom,
        }))

      if (tokenAllocationSorted.length <= 6) {
        return { tokens: mappedEntries, totalValue }
      }

      const others = {
        label: "Others",
        y: 0,
      }

      for (let i = 6; i < mappedEntries.length; i++) {
        others.y += mappedEntries[i].y
      }

      return { tokens: [...mappedEntries.slice(0, 5), others], totalValue }
    },
    [integrationsArray, walletTokens]
  )
}

export default useAllocation
