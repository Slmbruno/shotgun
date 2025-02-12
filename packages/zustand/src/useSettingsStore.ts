import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

interface Actions {
  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
}

export interface SettingsStoreState {
  favorites: {
    fr: string[]
    oi: string[]
  }
  actions: Actions
}

const initialState: Omit<SettingsStoreState, "actions"> = {
  favorites: {
    fr: [],
    oi: [],
  },
}

const useSettingsStore = create<SettingsStoreState>()(
  devtools(
    immer((set) => ({
      ...initialState,
      actions: {
        toggleFRFavorite: (denom: string) => {
          set(
            (state) => ({
              ...state,
              favorites: {
                ...state.favorites,
                fr: state.favorites.fr.includes(denom)
                  ? state.favorites.fr.filter((e) => e !== denom)
                  : [...state.favorites.fr, denom],
              },
            }),
            false,
            `toggleFRFavorite: ${denom}`
          )
        },
        toggleOIFavorite: (denom: string) => {
          set(
            (state) => ({
              ...state,
              favorites: {
                ...state.favorites,
                oi: state.favorites.oi.includes(denom)
                  ? state.favorites.oi.filter((e) => e !== denom)
                  : [...state.favorites.oi, denom],
              },
            }),
            false,
            `toggleOIFavorite: ${denom}`
          )
        },
      },
    })),
    {
      name: "shotgun-settings",
      // enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useSettingsStore
