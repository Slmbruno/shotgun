'use client'

import React, { useState } from 'react'
import {
  Star,
  Radio,
  Crosshair,
  Share2Icon,
  EllipsisVertical,
  ChartNoAxesColumn,
} from 'lucide-react'
import Link from 'next/link'
import Head from 'next/head'
import Identicon from 'react-identicons'
import { useParams } from 'next/navigation'
import { Copy, Share2 } from 'lucide-react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop } from '../../../hooks'
import { useTierStatsQuery, useTraderActivityFeedQuery } from '../hooks'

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
import RankStats from './RankStats'
import TraderStats from './TraderStats'
import ActivityFeed from '../ActivityFeed'
import TraderStatsTable from './TraderStatsTable'
import Dropdown from '../../../components/Dropdown'
import TraderOrdersTable from './TraderOrdersTable'
import { Image, TabSwitch } from '../../../components/ui'
import FavoritesButton from '../Favorites/FavoritesButton'
import BottomMenu, { BottomMenuRoute } from '../../../components/BottomMenu'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '../../../components/ui/Popover'

import { Tier } from '../../../types'
import { copyClipboard } from '../../../utils'
import { formatAddress } from '../../../utils/format'
import { PROTOCOLS, ProtocolKeys, envEnabledProtocols } from '../../../constants/protocols'

const navItems: BottomMenuRoute[] = [
  { text: 'Stats', Icon: ChartNoAxesColumn },
  { text: 'Rank', Icon: Crosshair },
  { text: 'Feed', Icon: Radio },
]

const TraderPage = () => {
  const [selected, setSelected] = useState('Stats')
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const [protocol, setProtocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols))

  const isDesktop = useIsDesktop()

  const { traderAddress } = useParams<{ traderAddress: string }>() //TODO protocol???

  const activityFeedQuery = useTraderActivityFeedQuery(traderAddress, 10, protocol)
  const aggregatedTierStats = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStats.data?.protocols.includes(entry)
  )

  const ProtocolsSelect = () => (
    <Select
      value={protocol ?? 'All Protocols'}
      onValueChange={(val: ProtocolKeys | 'All Protocols') =>
        setProtocol(val === 'All Protocols' ? null : val)
      }
    >
      <SelectTrigger size="sm" className="w-36">
        <SelectValue />
      </SelectTrigger>

      <SelectContent>
        <SelectGroup>
          <SelectItem value="All Protocols">All Protocols</SelectItem>

          {envEnabledProtocols.map((entry, idx) => (
            <SelectItem key={idx} disabled={!availableProtocols.includes(entry)} value={entry}>
              <div className="flex items-center gap-2">
                <Image alt="" src={PROTOCOLS[entry].image} className="size-4 rounded-full" />
                {entry}
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )

  if (isDesktop)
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

                <ProtocolsSelect />
              </div>
            </div>

            <TraderStats traderAddress={traderAddress} protocol={protocol} />

            <TraderOrdersTable address={traderAddress} protocol={protocol} />

            <TraderStatsTable protocol={protocol} />
          </div>

          <div className="flex h-full w-[455px] flex-col border-l border-border-background">
            <Dropdown name="Rank">
              <RankStats
                availableProtocols={availableProtocols}
                protocol={protocol}
                traderAddress={traderAddress}
              />
            </Dropdown>

            <Dropdown name="Activity Feed">
              <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
            </Dropdown>
          </div>
        </div>
      </div>
    )

  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex justify-between border-b border-border-background py-2 pl-3 pr-1.5">
        <div className="flex items-center">
          <Identicon
            size={24}
            string={traderAddress}
            className="grid size-10 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary"
          />

          <p className="ml-2 mr-3">{formatAddress(traderAddress)}</p>

          <Popover>
            <PopoverTrigger>
              <EllipsisVertical size={16} className="stroke-text-secondary" />
            </PopoverTrigger>
            <PopoverContent align="end" className="!w-32">
              <div className="flex flex-col gap-1 rounded-[10px] p-1 text-xs font-semibold">
                <p className="px-2 py-1 text-text-secondary">Actions:</p>

                <button onClick={() => {}} className="flex items-center gap-1.5 px-2 py-1">
                  <Copy size={12} className="stroke-text-secondary" />
                  <p>Copy Address</p>
                </button>

                <button onClick={() => {}} className="flex items-center gap-1.5 px-2 py-1">
                  <Star size={12} className="stroke-text-secondary" />
                  <p>Favorite</p>
                </button>

                <button onClick={() => {}} className="flex items-center gap-1.5 px-2 py-1">
                  <Share2Icon size={12} className="stroke-text-secondary" />
                  <p>Share</p>
                </button>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <ProtocolsSelect />
      </div>

      <div className="flex min-h-0 flex-1">
        {selected === 'Stats' ? (
          <div className="custom-scrollbar flex h-full min-w-0 flex-1 flex-col overflow-x-hidden p-4 lg:px-8 lg:py-5">
            <TraderStats traderAddress={traderAddress} protocol={protocol} />

            <TraderOrdersTable address={traderAddress} protocol={protocol} />

            <TraderStatsTable protocol={protocol} />
          </div>
        ) : selected === 'Rank' ? (
          <div className="grid size-full">
            <RankStats
              availableProtocols={availableProtocols}
              protocol={protocol}
              traderAddress={traderAddress}
            />
          </div>
        ) : (
          <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
        )}
      </div>

      <BottomMenu navItems={navItems} initialState={[selected, setSelected]} />
    </div>
  )
}

export default TraderPage
