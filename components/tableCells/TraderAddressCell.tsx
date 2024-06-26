import React from 'react'
import { Copy } from 'react-feather'
import { Row } from '@tanstack/react-table'

import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { Trade } from '../../types'
import { copyClipboard } from '../../utils'
import { MARKETS } from '../../constants/markets'
import { formatAddress } from '../../utils/format'
import { Image } from '../ui'

interface Props {
  row: Row<Trade>
  image?: boolean
}

const TraderAddressCell = ({ row, image }: Props) => {
  return (
    <div>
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
                src={MARKETS[row.original.protocol].image}
                className="size-[14px] shrink-0 rounded-full border border-background-surface2"
              />
            )}

            <p className="text-text-secondary group-hover:text-text group-hover:underline">
              {formatAddress(row.original.wallet_address, true)}
            </p>

            <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
          </button>
        </TooltipTrigger>

        <TooltipContent>
          <p>Copy</p>
        </TooltipContent>
      </Tooltip>

      <p className="capitalize text-text-muted">
        {`${MARKETS[row.original.protocol].name} • ${MARKETS[row.original.protocol].chain.toLowerCase()}`}
      </p>
    </div>
  )
}

export default TraderAddressCell
