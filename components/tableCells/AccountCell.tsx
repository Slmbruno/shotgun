"use client"

import React from "react"
import { Copy } from "lucide-react"

import UserAvatar from "~/app/traders/components/UserAvatar"

import { TraderStats } from "../../types"
import { copyClipboard } from "../../utils"
import { formatAddress } from "../../utils/format"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"

type Props = {
  data: TraderStats
  size?: number
}

const AccountCell = ({ data, size }: Props) => {
  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={data.has_open_trade} size={size} />

      <div className="flex flex-col gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="group flex items-center gap-1 lg:gap-2"
              onClick={(e) => {
                e.stopPropagation()
                copyClipboard(data.wallet_address)
              }}
            >
              <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address)}</p>

              <Copy className="size-3 stroke-text-muted group-hover:stroke-text-secondary" />
            </button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Copy</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
}

export default AccountCell
