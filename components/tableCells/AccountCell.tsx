'use client'

import React from 'react'
import Identicon from 'react-identicons'
import { Copy, User } from 'lucide-react'

import { useIsDesktop } from '../../hooks'

import { Image, ImagesStack } from '../ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/Tooltip'

import { TraderStats } from '../../types'
import { useSettingsStore } from '../../stores'
import { cn, copyClipboard } from '../../utils'
import { formatAddress } from '../../utils/format'
import { PROTOCOLS } from '../../constants/protocols'

type Props = {
  data: TraderStats
}

const AccountCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  const wallet = useSettingsStore((s) => s.wallet)
  // const [inputValue, setInputValue] = useState('')

  return (
    <div className="relative flex items-center gap-3">
      {/*   <Popover>
          <PopoverTrigger asChild>
            <FavoritesButton traderAddress={data.wallet_address} size={16} />
          </PopoverTrigger>
        <PopoverContent align="start">
            <p>Add to Favorites</p>
            <Input
              inputSize="small"
              placeholder="Find a list"
              value={inputValue}
              className=""
              onChange={(e) => setInputValue(e.target.value)}
            />

            <button
              onClick={(e) => e.stopPropagation()}
              className="flex w-full items-center gap-4 p-2 hover:bg-hover-surface1"
            >
              <Plus size={16} className="stroke-text-secondary" />
              <p>New List</p>
            </button>

            <div className="flex flex-col">
              {favoritesList
                ?.filter((list) =>
                  inputValue === ''
                    ? true
                    : list.name.toLowerCase().includes(inputValue.toLowerCase())
                )
                .map((list) => (
                  <button
                    key={list.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      e.preventDefault()
                      list.list_users.includes(data.wallet_address)
                        ? deleteUserToFavoritesListMutation({ list_id: list.id, address: data.wallet_address })
                        : addUserToFavoritesListMutation({ list_id: list.id, address: data.wallet_address })
                    }}
                    className="flex items-center justify-between p-2 hover:bg-hover-surface1"
                  >
                    <p>{list.name}</p>
                    {list.list_users.includes(data.wallet_address) && (
                      <Check size={16} className="stroke-primary" />
                    )}
                  </button>
                ))}
            </div>
          </PopoverContent> 
        </Popover>*/}

      {isDesktop && (
        <div className="relative grid size-8">
          <div
            className={cn(
              'grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3',
              { 'bg-primary': wallet?.address === data.wallet_address }
            )}
          >
            {wallet?.address === data.wallet_address ? (
              <User size={16} className="stroke-background" />
            ) : (
              <Identicon string={data.wallet_address} size={32} />
            )}
            {data.has_open_trade && (
              <div className="absolute right-0 top-0 size-3 rounded-full border border-border bg-profit-light" />
            )}
          </div>
        </div>
      )}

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
              {isDesktop ? (
                <Copy className="stroke-text-muted group-hover:stroke-text-secondary" size={12} />
              ) : (
                data.has_open_trade && (
                  <div className="size-2 rounded-full border border-border bg-profit-light" />
                )
              )}
            </button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Copy</p>
          </TooltipContent>
        </Tooltip>

        {data.protocol ? (
          <Image
            alt=""
            src={PROTOCOLS[data.protocol]?.image}
            className="size-[14px] rounded-full border border-border-secondary"
          />
        ) : (
          <ImagesStack images={data.protocols.map((protocol) => PROTOCOLS[protocol].image)} />
        )}
      </div>
    </div>
  )
}

export default AccountCell
