"use client"

import React from "react"

import { UserReferralStats } from "@shotgun/types/referrals"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { copyClipboard } from "~/utils"
import Identicon from "../Identicon"

type Props = {
  data: {
    wallet_address: string
    tier?: UserReferralStats["tier"]
  }
}

const TraderCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="flex items-center gap-2">
        <div className="grid size-4 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
          <Identicon string={data.wallet_address} size={16} />
        </div>
        <p>{formatAddress(data.wallet_address)}</p>
      </div>
    )
  }

  return (
    <button
      className="flex flex-col"
      onClick={(e) => {
        e.stopPropagation()
        copyClipboard(data.wallet_address)
      }}
    >
      <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address, 2)}</p>

      {data.tier && (
        <div
          className={cn("capitalize", data.tier.includes("1") ? "text-primary" : "text-yellow-500")}
        >
          {data.tier.replace("_", " ")}
        </div>
      )}
    </button>
  )
}

export default TraderCell
