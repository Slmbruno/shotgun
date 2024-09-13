import React from 'react'
import { Copy } from 'lucide-react'
import { Row } from '@tanstack/react-table'

import { Image } from '../ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { Trade } from '../../types'
import { copyClipboard } from '../../utils'
import { formatAddress } from '../../utils/format'
import { PROTOCOLS } from '../../constants/protocols'
import { useIsDesktop } from '../../hooks'

interface Props {
  row: Row<Trade>
  image?: boolean
}

const TraderAddressCell = ({ row, image }: Props) => {
  const isDesktop = useIsDesktop()

  if (isDesktop)
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="group flex items-center gap-2"
            onClick={(e) => {
              e.stopPropagation()
              copyClipboard(row.original.wallet_address)
            }}
          >
            {image && (
              <Image
                alt=""
                src={PROTOCOLS[row.original.protocol].image}
                className="size-[14px] shrink-0 rounded-full border border-background-surface2"
              />
            )}

            <p className="text-[#5689D6] group-hover:underline">
              {formatAddress(row.original.wallet_address)}
            </p>

            <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
          </button>
        </TooltipTrigger>

        <TooltipContent>
          <p>Copy</p>
        </TooltipContent>
      </Tooltip>
    )

  return (
    <button
      className="group flex flex-col gap-0.5"
      onClick={(e) => {
        e.stopPropagation()
        copyClipboard(row.original.wallet_address)
      }}
    >
      <p className="text-[#5689D6] group-hover:underline">
        {formatAddress(row.original.wallet_address)}
      </p>
      <div className="flex items-center gap-1">
        {image && (
          <Image
            alt=""
            src={PROTOCOLS[row.original.protocol].image}
            className="size-[14px] shrink-0 rounded-full border border-background-surface2"
          />
        )}
        <p className="text-text-secondary">{PROTOCOLS[row.original.protocol].name}</p>
      </div>
    </button>
  )
}

export default TraderAddressCell
