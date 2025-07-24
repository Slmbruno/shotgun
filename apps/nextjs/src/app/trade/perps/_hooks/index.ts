import { useMemo } from "react"
import * as hl from "@nktkas/hyperliquid"
import { skipToken, useQuery } from "@tanstack/react-query"
import useLocalStorageState from "use-local-storage-state"
import { privateKeyToAccount } from "viem/accounts"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import useWalletDataClient from "../../spot/_components/useWalletData"

import { apiBaseUrl } from "~/constants"
import { decodeData } from "~/lib/decoder"
import { useHyperliquidStore } from "../hyperliquid-store"
import { httpTransport } from "../utils"

// eslint-disable-next-line no-restricted-properties
const TEST_WALLET_PRIVATE_KEY = process.env.NEXT_PUBLIC_HYPERLIQUID_PK as `0x${string}`

const OX_ADDRESS = "0x0000000000000000000000000000000000000000"

export const useHyperliquidPrivateKey = () => {
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  const { perpsWallet } = useWalletDataClient()

  const [forceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  return useQuery({
    queryKey: ["decoded", { id: perpsWallet?.address, isTest: forceTestWallet }],
    queryFn: forceTestWallet
      ? () => TEST_WALLET_PRIVATE_KEY
      : userAccountQuery.data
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
  })
}

export const useHyperliquidAddressWithFallback = () => {
  const [forceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  const { perpsWallet } = useWalletDataClient()

  if (forceTestWallet) {
    const wallet = privateKeyToAccount(TEST_WALLET_PRIVATE_KEY)
    return wallet.address
  }

  return (perpsWallet?.address ?? OX_ADDRESS) as `0x${string}`
}

export const useExchangeClient = () => {
  const hyperliquidPrivateKey = useHyperliquidPrivateKey()

  return useQuery({
    queryKey: ["exchangeClient", hyperliquidPrivateKey],
    queryFn: hyperliquidPrivateKey.data
      ? () => {
          const wallet = privateKeyToAccount(hyperliquidPrivateKey.data)
          return new hl.ExchangeClient({ transport: httpTransport, wallet })
        }
      : skipToken,
    staleTime: Infinity,
  })
}

export const usePerpsFavoriteAssets = () => {
  return useLocalStorageState<string[]>("favorite-assets-perps", { defaultValue: [] })
}

// derived state from webData2 websockets. there might be some possible improvements where the data is transformed on the handler
export const useHyperliquidAssets = () => {
  const webData2 = useHyperliquidStore((state) => state.webData2)

  return useMemo(() => {
    if (!webData2) return []

    return webData2.meta.universe
      .map((entry, index) => {
        const assetContext = webData2.assetCtxs[index]

        if (!assetContext) {
          return null
        }

        return {
          // https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/asset-ids
          id: index,
          ...entry,
          ...assetContext,
        }
      })
      .filter((entry) => entry !== null)
  }, [webData2])
}
