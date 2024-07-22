'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import Identicon from 'react-identicons'
import { useParams } from 'next/navigation'
import { Copy, Share2 } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useTierStatsQuery } from '../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectGroup,
  SelectTrigger,
  SelectContent,
} from '../../../components/ui/Select'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../../components/ui/Breadcrumb'
import InfoPanel from './InfoPanel'
import TraderStats from './TraderStats'
import TraderStatsTable from './TraderStatsTable'
import TraderOrdersTable from './TraderOrdersTable'
import FavoritesButton from '../Favorites/FavoritesButton'
import { Image, TabSwitch } from '../../../components/ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { Tier } from '../../../types'
import { copyClipboard } from '../../../utils'
import { formatAddress } from '../../../utils/format'
import { MARKETS, MarketKeys } from '../../../constants/markets'

const TraderPage = () => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const { traderAddress } = useParams<{ traderAddress: string }>() //protocol???

  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys))
  )

  const aggregatedTierStats = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex h-full">
        <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden p-4 lg:px-8 lg:py-5">
          <div className="mb-4 flex items-center justify-between">
            {/* <Link
            href="/traders"
            className="flex cursor-pointer items-center gap-3 text-text-secondary hover:text-text"
          >
            <ArrowLeft className="size-4" />
            <p className="text-sm font-medium">Explore Traders</p>
          </Link> */}

            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/traders">Traders</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{formatAddress(traderAddress)}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <TabSwitch
              activeTab={activeTab}
              tabs={[
                { value: 'Perps', label: 'Perps' },
                { value: 'Spot', label: 'Spot' },
              ]}
              role="perps"
              onChange={setActiveTab}
            />
          </div>

          <div className="mb-4 flex items-center gap-4">
            <div className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
              <Identicon string={traderAddress} size={40} />
            </div>
            <p className="text-2xl">{formatAddress(traderAddress)}</p>

            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="group p-[10px]" onClick={() => copyClipboard(traderAddress)}>
                    <Copy size={20} className="stroke-text-muted group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Copy</p>
                </TooltipContent>
              </Tooltip>

              <FavoritesButton traderAddress={traderAddress} />

              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="group p-[10px]" onClick={() => copyClipboard(traderAddress)}>
                    <Share2 size={20} className="stroke-text-muted group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Share</p>
                </TooltipContent>
              </Tooltip>

              <Select
                value={protocol ?? 'All'}
                onValueChange={(val: MarketKeys | 'All') => setProtocol(val === 'All' ? null : val)}
              >
                <SelectTrigger size="sm" className="w-28">
                  <div className="flex items-center gap-2">
                    {protocol && (
                      <Image
                        alt=""
                        src={MARKETS[protocol].image}
                        width={16}
                        height={16}
                        className="rounded-full"
                      />
                    )}
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="All">All</SelectItem>
                    {Object.values(MarketKeys)?.map((entry, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Image
                          alt=""
                          src={MARKETS[entry].image}
                          width={16}
                          height={16}
                          className="rounded-full"
                        />
                        <SelectItem
                          disabled={!aggregatedTierStats.data?.protocols.includes(entry)}
                          value={entry}
                        >
                          {entry}
                        </SelectItem>
                      </div>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <TraderStats traderAddress={traderAddress} protocol={protocol} />

          <div className="mb-8">
            <h2 className="mb-4 text-base font-semibold">Orders</h2>
            <TraderOrdersTable address={traderAddress} protocol={protocol} />
          </div>

          <div>
            <h2 className="mb-4 text-base font-semibold">Global Statistics</h2>
            <TraderStatsTable />
          </div>
        </div>

        <InfoPanel />
      </div>
    </div>
  )
}

export default TraderPage
