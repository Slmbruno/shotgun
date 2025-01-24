import { View } from "react-native"
import { User } from "lucide-react-native"

import { cn } from "@shotgun/utils"
import useAccountStore from "@shotgun/zustand/useAccountStore"

import Identicon from "./Identicon"

type Props = {
  address: string
  hasOpenTrade: boolean
  size?: number
}

const UserAvatar = ({ address, hasOpenTrade, size }: Props) => {
  const isMyWalet = useAccountStore((s) => s.wallet?.address === address)

  const finalSize = size ?? 20

  return (
    <View className="relative grid" style={{ width: finalSize, height: finalSize }}>
      <View
        style={{ width: finalSize, height: finalSize }}
        className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full", {
          "bg-primary": isMyWalet,
        })}
      >
        {isMyWalet ? (
          <User size={finalSize / 2} className="stroke-background" />
        ) : (
          <Identicon size={size} string={address} />
        )}

        {hasOpenTrade && (
          <View
            style={{ width: finalSize / 3, height: finalSize / 3 }}
            className="absolute right-0 top-0 rounded-full bg-[#60CA8B]"
          />
        )}
      </View>
    </View>
  )
}

export default UserAvatar
