import { View } from "react-native"
import { User } from "lucide-react-native"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import Identicon from "./Identicon"

type Props = {
  address: string
  hasOpenTrade: boolean
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, size }: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const isMyWallet = activeWallets.includes(address)

  const finalSize = size ?? 20

  return (
    <View style={{ width: finalSize, height: finalSize }} className="relative">
      <View
        style={{ width: finalSize, height: finalSize }}
        className={cn("items-center justify-center rounded-full", { "bg-primary": isMyWallet })}
      >
        {isMyWallet ? (
          <User size={finalSize / 2} className="stroke-background" />
        ) : (
          <Identicon size={size} string={address} />
        )}

        {hasOpenTrade && (
          <View
            style={{ width: finalSize / 3, height: finalSize / 3 }}
            className="absolute top-0 right-0 rounded-full bg-[#60CA8B]"
          />
        )}
      </View>
    </View>
  )
}

export default UserAvatar
