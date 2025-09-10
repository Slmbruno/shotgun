import { toast } from "sonner"
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { BlacklistItem } from "@shotgun/types"

import { createOrUpdateUserStorage, getUserStorageByKey } from "./userStorageApi"

export const BLACKLIST_LIMIT = 1000

interface Actions {
  addItem: (item: BlacklistItem) => void
  removeItem: (item: BlacklistItem) => void
  clearItems: () => void
  toggleShowHidden: () => void
  initializeBlacklistStore: (baseUrl: string, authToken: string | null) => Promise<void>
  save: () => Promise<void>
}

export interface BlacklistStoreState {
  items: BlacklistItem[]
  showHidden: boolean
  isLoading: boolean
  isSaving: boolean
  error: string | null
  isInitialized: boolean
  actions: Actions
}

const initialState: Omit<
  BlacklistStoreState,
  "actions" | "isLoading" | "isSaving" | "error" | "isInitialized"
> = {
  items: [],
  showHidden: false,
}

const BLACKLIST_STORAGE_KEY = "shotgun-blacklist"
let apiConfig: { baseUrl: string; authToken: string | null } | null = null

const useBlacklistStore = create<BlacklistStoreState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      isLoading: false,
      isSaving: false,
      error: null,
      isInitialized: false,
      actions: {
        initializeBlacklistStore: async (baseUrl: string, authToken: string | null) => {
          if (!authToken) return

          apiConfig = { baseUrl, authToken }

          set((state) => {
            state.isLoading = true
            state.error = null
          })

          try {
            const blacklistData = await getUserStorageByKey(
              baseUrl,
              authToken,
              BLACKLIST_STORAGE_KEY
            )

            const parsedData = JSON.parse(blacklistData.data) as {
              items?: BlacklistItem[]
              showHidden?: boolean
            }

            set((state) => {
              if (Array.isArray(parsedData.items)) {
                state.items = parsedData.items
              }
              if (typeof parsedData.showHidden === "boolean") {
                state.showHidden = parsedData.showHidden
              }
              state.isLoading = false
              state.isInitialized = true
            })
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error)
            const is404 =
              errorMessage.includes("404") ||
              errorMessage.includes("not found") ||
              errorMessage.includes("Not Found")

            if (is404) {
              // Use defaults silently
              set((state) => {
                state.isLoading = false
                state.error = null
                state.isInitialized = true
              })
            } else {
              set((state) => {
                state.isLoading = false
                state.error = errorMessage
                state.isInitialized = true
              })
            }
          }
        },
        addItem: (item) => {
          set((state) => {
            const exists = state.items.some(
              (existingItem) => existingItem.value === item.value && existingItem.type === item.type
            )

            if (!exists) {
              if (state.items.length < BLACKLIST_LIMIT) {
                state.items.push(item)
              } else {
                toast.error("Blacklist limit reached")
              }
            }
          })
          setTimeout(() => void get().actions.save(), 0)
        },
        removeItem: (item) => {
          set((state) => {
            state.items = state.items.filter((i) => i.value !== item.value)
          })
          setTimeout(() => void get().actions.save(), 0)
        },
        clearItems: () => {
          set((state) => {
            state.items = []
          })
          setTimeout(() => void get().actions.save(), 0)
        },
        save: async () => {
          if (!apiConfig?.authToken) return

          const state = get()

          const blacklistDataToSave = {
            items: state.items,
            showHidden: state.showHidden,
          }

          set((state) => {
            state.isSaving = true
            state.error = null
          })

          try {
            await createOrUpdateUserStorage(
              apiConfig.baseUrl,
              apiConfig.authToken,
              BLACKLIST_STORAGE_KEY,
              JSON.stringify(blacklistDataToSave)
            )

            set((state) => {
              state.isSaving = false
            })
          } catch (error) {
            set((state) => {
              state.isSaving = false
              state.error = error instanceof Error ? error.message : "Failed to save blacklist data"
            })
          }
        },
        toggleShowHidden: () => {
          set((state) => {
            state.showHidden = !state.showHidden
          })
          setTimeout(() => void get().actions.save(), 0)
        },
      },
    })),
    {
      name: "Blacklist Store",
      enabled: process.env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useBlacklistStore
