import * as Ably from "ably"
import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

interface AblyConnectionState {
  connectionState: Ably.ConnectionState
  actions: {
    setConnectionState: (state: Ably.ConnectionState) => void
  }
}

const useAblyConnectionStore = create<AblyConnectionState>()(
  devtools(
    immer((set) => ({
      connectionState: "disconnected",
      actions: {
        setConnectionState: (state) => {
          set({ connectionState: state })
        },
      },
    })),
    {
      name: "shotgun-ably-connection",
      trace: true,
    }
  )
)

export default useAblyConnectionStore
