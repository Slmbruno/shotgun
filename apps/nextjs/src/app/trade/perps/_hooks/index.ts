import { useEffect, useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { skipToken, useQuery, UseQueryOptions } from "@tanstack/react-query"
import useLocalStorageState from "use-local-storage-state"
import { privateKeyToAccount } from "viem/accounts"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import useWalletDataClient from "../../spot/_components/useWalletData"

import { apiBaseUrl } from "~/constants"
import { decodeData } from "~/lib/decoder"
import { useHyperliquidStore } from "../hyperliquid-store"
import { BUILDER_ADDRESS, httpTransport } from "../utils"

const OX_ADDRESS = "0x0000000000000000000000000000000000000000"

export const useHyperliquidPrivateKey = (
  queryOptions?: Partial<UseQueryOptions<`0x${string}`, unknown, `0x${string}`>>
) => {
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  const { perpsWallet } = useWalletDataClient()

  return useQuery({
    queryKey: ["decoded", { id: perpsWallet?.address }],
    queryFn: userAccountQuery.data
      ? async () => {
          const res = await decodeData(userAccountQuery.data.session_id)

          if (!res) {
            throw new Error("Failed to decode data")
          }

          // would be better to do runtime validation with something like zod but we can just assume the hex string is valid for now
          return res as `0x${string}`
        }
      : skipToken,
    staleTime: Infinity,
    ...queryOptions,
  })
}

export const useHyperliquidAddressWithFallback = () => {
  const { perpsWallet } = useWalletDataClient()

  return (perpsWallet?.address ?? OX_ADDRESS) as `0x${string}`
}

export const useExchangeClient = () => {
  const hyperliquidPrivateKey = useHyperliquidPrivateKey()
  const [isApprovingFee, setIsApprovingFee] = useState(false)
  const [approvalError, setApprovalError] = useState<unknown>(null)
  const [isFeeApproved, setIsFeeApproved] = useState(
    localStorage.getItem("hyperliquid-user") === "true"
  )

  const exchangeClientQuery = useQuery({
    queryKey: ["exchangeClient", hyperliquidPrivateKey],
    queryFn: hyperliquidPrivateKey.data
      ? () => {
          const wallet = privateKeyToAccount(hyperliquidPrivateKey.data)
          return new hl.ExchangeClient({ transport: httpTransport, wallet })
        }
      : skipToken,
    staleTime: Infinity,
  })

  useEffect(() => {
    const approveBuilderFeeIfNeeded = async () => {
      if (!exchangeClientQuery.data || isFeeApproved) {
        return
      }

      setIsApprovingFee(true)
      setApprovalError(null)

      try {
        await exchangeClientQuery.data.approveBuilderFee({
          maxFeeRate: "0.1%",
          builder: BUILDER_ADDRESS,
        })

        localStorage.setItem("hyperliquid-user", "true")
        setIsFeeApproved(true)
      } catch (error) {
        console.warn("Failed to approve builder fee:", error)
        setApprovalError(error)
      } finally {
        setIsApprovingFee(false)
      }
    }

    void approveBuilderFeeIfNeeded()
  }, [exchangeClientQuery.data, isFeeApproved])

  return {
    ...exchangeClientQuery,
    isApprovingFee,
    approvalError,
    isFeeApproved,
  }
}

export const usePerpsFavoriteAssets = () => {
  return useLocalStorageState<string[]>("favorite-assets-perps", { defaultValue: [] })
}

export type DerivedAsset = hl.PerpsUniverse & hl.PerpsAssetCtx & { id: number }

// derived state from webData2 websockets. there might be some possible improvements where the data is transformed on the handler
export const useHyperliquidAssets = (): DerivedAsset[] => {
  const webData2 = useHyperliquidStore((state) => state.webData2)

  return useMemo(() => {
    if (!webData2) return []

    return webData2.meta.universe
      .map((entry, index) => {
        const assetContext = webData2.assetCtxs[index]

        if (!assetContext) {
          return null
        }

        const derivedAsset: DerivedAsset = {
          // https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/asset-ids
          id: index,
          ...entry,
          ...assetContext,
        }

        return derivedAsset
      })
      .filter((entry) => entry !== null)
  }, [webData2])
}
