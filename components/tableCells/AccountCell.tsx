'use client'

import { Star } from 'lucide-react'
import { Copy } from 'react-feather'
import Identicon from 'react-identicons'

import useAddFavoriteMutation from '../../app/traders/hooks/favorites/useAddFavoriteMutation'

import { Image, ImagesStack } from '../ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { TraderStats } from '../../types'
import { cn, copyClipboard } from '../../utils'
import { MARKETS } from '../../constants/markets'
import { formatAddress } from '../../utils/format'

type Props = {
  data: TraderStats
}

const AccountCell = ({ data }: Props) => {
  const { mutate: addFavorite } = useAddFavoriteMutation()

  return (
    <div className="relative flex items-center gap-3">
      <button
        className="group"
        onClick={(e) => {
          e.stopPropagation()
          addFavorite({ list_id: 'list_id' })
        }}
      >
        <Star
          size={16}
          className={cn('stroke-text-secondary group-hover:stroke-primary', {
            ['fill-pristroke-primary-light stroke-primary-light']:
              false /*  whatchlist.includes(id) */,
          })}
        />
      </button>

      <div className="relative grid size-8">
        <div className="size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3">
          <Identicon string={data.wallet_address} size={32} />
          {data.has_open_trade && (
            <div className="absolute right-0 top-0 size-3 rounded-full border border-border bg-profit-light" />
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              className="group flex items-center gap-2"
              onClick={(e) => {
                e.stopPropagation()
                copyClipboard(data.wallet_address)
              }}
            >
              <p className="text-text group-hover:text-text group-hover:underline">
                {formatAddress(data.wallet_address)}
              </p>
              <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
            </button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Copy</p>
          </TooltipContent>
        </Tooltip>

        {data.protocol ? (
          <Image
            alt=""
            src={MARKETS[data.protocol]?.image}
            className="size-[14px] rounded-full border border-border-secondary"
          />
        ) : (
          <ImagesStack images={data.protocols.map((protocol) => MARKETS[protocol].image)} />
        )}
      </div>
    </div>
  )
}

export default AccountCell
