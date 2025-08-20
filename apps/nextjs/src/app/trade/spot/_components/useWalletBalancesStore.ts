"use client"

import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import {
  TokenBalances,
  WalletBalances,
} from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import handleApiResponse from "@shotgun/utils/api"

import { WSBalance } from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"

interface Actions {
  init: (wallets: string[]) => Promise<void>
  updateWalletBalance: (wallet: string, balance: WSBalance) => void
  fetchMissingMetadata: () => Promise<void>
  updateTokenMetadata: (tokenAddress: string, metadata: TokenMetadata, price: number) => void
}

type TokenMetadata = {
  name: string
  symbol: string
  image: string
  decimals: number
}

interface WalletBalancesState {
  isInitialized: boolean
  isInitializing: boolean
  balances: WalletBalances
  wallets: string[]
  tokensWithoutMetadata: Set<string>
  isFetchingMetadata: boolean
  actions: Actions
}

const initialState: Omit<WalletBalancesState, "actions"> = {
  isInitialized: false,
  isInitializing: false,
  balances: {},
  wallets: [],
  tokensWithoutMetadata: new Set(),
  isFetchingMetadata: false,
}

export const useWalletBalancesStore = create<WalletBalancesState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      actions: {
        init: async (wallets) => {
          if (wallets.length === 0) return

          set((state) => {
            state.isInitializing = true
          })

          try {
            const balances: WalletBalances = {}

            await Promise.all(
              wallets.map(async (address) => {
                try {
                  const url = new URL(`${solanaApiBaseUrl}/wallet/${address}/tokens/balances`)
                  url.searchParams.append("prices", "true")
                  url.searchParams.append("use_cache", "false")
                  url.searchParams.append("add_metadata", "true")

                  const res = await fetch(url.toString())
                  const data = await handleApiResponse(res)

                  if (data) {
                    balances[address] = data as TokenBalances
                  }
                } catch (error) {
                  console.error(`Failed to fetch balances for ${address}:`, error)
                }
              })
            )

            set((state) => {
              state.balances = balances
            })
          } catch (error) {
            console.error("Failed to initialize balances:", error)
          } finally {
            set((state) => {
              state.isInitializing = false
              state.isInitialized = true
            })
          }
        },
        updateWalletBalance: (wallet, balance) => {
          const currentBalances = get().balances

          let walletBalances = currentBalances[wallet]

          if (!walletBalances) {
            walletBalances = {}

            walletBalances[balance.token] = {
              raw_balance: String(balance.amount),
              balance: String(balance.amount),
              decimals: null,
              metadata: undefined,
              price: null,
            }

            currentBalances[wallet] = walletBalances

            console.log("[NEW BALANCE]: ", balance)

            set((state) => {
              state.balances = currentBalances
              state.tokensWithoutMetadata.add(balance.token)
            })

            return
          }

          let walletTokenBalances = walletBalances[balance.token]

          if (!walletTokenBalances) {
            walletTokenBalances = {
              raw_balance: String(balance.amount),
              balance: String(balance.amount),
              decimals: null,
              metadata: undefined,
              price: null,
            }
          } else {
            walletTokenBalances = {
              ...walletTokenBalances,
              balance: String(balance.amount),
            }
          }

          console.log("[UPDATE BALANCE]: ", balance)

          set((state) => {
            state.balances = {
              ...state.balances,
              [wallet]: {
                ...walletBalances,
                [balance.token]: walletTokenBalances,
              },
            }

            if (!walletTokenBalances.metadata) {
              state.tokensWithoutMetadata.add(balance.token)
            }
          })
        },
        fetchMissingMetadata: async () => {
          const { tokensWithoutMetadata, isFetchingMetadata } = get()

          if (isFetchingMetadata || tokensWithoutMetadata.size === 0) {
            return
          }

          set((state) => {
            state.isFetchingMetadata = true
          })

          try {
            const tokenAddresses = Array.from(tokensWithoutMetadata)

            const url = new URL(`${solanaApiBaseUrl}/tokens/multiple`)

            const res = await fetch(url.toString(), {
              method: "POST",
              headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ tokens: tokenAddresses }),
            })

            const data = await handleApiResponse<{
              tokens: Record<
                string,
                {
                  name: string
                  denom: string
                  image: string
                  decimals: number
                  token_address: string
                }
              >
            }>(res)

            await Promise.all(
              Object.values(data.tokens).map(async (tokenData) => {
                const priceRes = await fetch(
                  `${solanaApiBaseUrl}/tokens/${tokenData.token_address}/price?price_change=false`
                )
                const priceData = (await priceRes.json()) as { price: number }

                get().actions.updateTokenMetadata(
                  tokenData.token_address,
                  {
                    name: tokenData.name,
                    symbol: tokenData.denom,
                    image: tokenData.image,
                    decimals: tokenData.decimals,
                  },
                  priceData.price
                )
              })
            )
          } catch (error) {
            console.error("Failed to fetch missing metadata:", error)
          } finally {
            set((state) => {
              state.isFetchingMetadata = false
            })
          }
        },
        updateTokenMetadata: (tokenAddress, metadata, price) => {
          const currentBalances = get().balances

          // Create a new balances object with updates
          const updatedBalances = { ...currentBalances }

          Object.keys(currentBalances).forEach((wallet) => {
            const walletBalances = currentBalances[wallet]
            const tokenBalance = walletBalances?.[tokenAddress]

            if (!tokenBalance || !currentBalances[wallet]) return

            // Create new wallet object with updated token
            updatedBalances[wallet] = {
              ...walletBalances,
              [tokenAddress]: {
                ...tokenBalance,
                decimals: metadata.decimals,
                price,
                metadata: {
                  name: metadata.name,
                  symbol: metadata.symbol,
                  image: metadata.image,
                },
              },
            }
          })

          set((state) => {
            state.tokensWithoutMetadata.delete(tokenAddress)
            state.balances = updatedBalances
          })
        },
      },
    })),
    {
      name: "Wallet Balances Store",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)
