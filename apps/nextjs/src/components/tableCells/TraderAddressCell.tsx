import React from "react"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { formatAddress } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import { Image } from "../ui"
import CopyButton from "../ui/CopyButton"

interface Props {
  data: {
    protocol: ProtocolKeys
    wallet_address: string
  }
  image?: boolean
}

const TraderAddressCell = ({ data, image }: Props) => {
  const isDesktop = useIsDesktop()

  if (isDesktop)
    return (
      <div className="group flex items-center gap-2">
        {image && (
          <Image
            alt=""
            src={PROTOCOLS[data.protocol].image}
            className="size-4 shrink-0 rounded-full border border-background-surface2"
          />
        )}

        <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address, 2)}</p>

        <CopyButton size={12} text={data.wallet_address} />
      </div>
    )

  return (
    <button
      className="group flex flex-col gap-0.5"
      onClick={(e) => {
        e.stopPropagation()
        copyClipboard(data.wallet_address)
      }}
    >
      <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address, 3)}</p>
      <div className="flex items-center gap-1">
        {image && (
          <Image
            alt=""
            src={PROTOCOLS[data.protocol].image}
            className="size-3 shrink-0 rounded-full border border-background-surface2"
          />
        )}
        <p className="text-muted-foreground">{PROTOCOLS[data.protocol].name}</p>
      </div>
    </button>
  )
}

export default TraderAddressCell
