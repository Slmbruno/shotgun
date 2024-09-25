import React from 'react'
import { Copy } from 'lucide-react'

import { Image } from '../ui'
import { useIsDesktop } from '../../hooks'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { copyClipboard } from '../../utils'
import { formatAddress } from '../../utils/format'
import { ProtocolKeys, PROTOCOLS } from '../../constants/protocols'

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
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            className="group flex items-center gap-2"
            onClick={(e) => {
              e.stopPropagation()
              copyClipboard(data.wallet_address)
            }}
          >
            {image && (
              <Image
                alt=""
                src={PROTOCOLS[data.protocol].image}
                className="size-[14px] shrink-0 rounded-full border border-background-surface2"
              />
            )}

            <p className="text-[#5689D6] group-hover:underline">
              {formatAddress(data.wallet_address)}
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
        copyClipboard(data.wallet_address)
      }}
    >
      <p className="text-[#5689D6] underline">{formatAddress(data.wallet_address)}</p>
      <div className="flex items-center gap-1">
        {image && (
          <Image
            alt=""
            src={PROTOCOLS[data.protocol].image}
            className="size-[14px] shrink-0 rounded-full border border-background-surface2"
          />
        )}
        <p className="text-text-secondary">{PROTOCOLS[data.protocol].name}</p>
      </div>
    </button>
  )
}

export default TraderAddressCell
