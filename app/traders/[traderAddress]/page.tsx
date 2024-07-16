'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import { toast } from 'sonner'
import Identicon from 'react-identicons'
import { useParams } from 'next/navigation'
import { Copy, Share2, Star } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import useGetFavoritesList from '../Favorites/useGetFavoritesList'
import useCreateUserMutation from '../Favorites/useCreateUserMutation'
import { useTierStatsQuery, useTraderGeneralStatsQuery } from '../hooks'
import useAddFavoritesListMutation from '../Favorites/useAddFavoritesListMutation'
import useAddUserToFavoritesListMutation from '../Favorites/useAddUserToFavoritesListMutation'
import useDeleteUserToFavoritesListMutation from '../Favorites/useDeleteUserToFavoritesListMutation'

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
import PolarChart from './PolarChart'
import TraderStats from './TraderStats'
import ActivityFeed from '../ActivityFeed'
import Loading from '../../../components/Loading'
import TraderStatsTable from './TraderStatsTable'
import TraderOrdersTable from './TraderOrdersTable'
import Dropdown from '../../../components/Dropdown'
import { Image, Skeleton, TabSwitch } from '../../../components/ui'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../../components/ui/Tooltip'

import { Tier } from '../../../types'
import { useSettingsStore } from '../../../stores'
import { cn, copyClipboard } from '../../../utils'
import { formatAddress } from '../../../utils/format'
import { MARKETS, MarketKeys } from '../../../constants/markets'

const RankingTag = ({ isLoading, value }: { isLoading: boolean; value?: number }) => {
  let placement = ''

  if (value === 1) {
    placement = 'st'
  } else if (value === 2) {
    placement = 'nd'
  } else if (value === 3) {
    placement = 'rd'
  } else {
    placement = 'th'
  }

  if (isLoading) {
    return <Skeleton />
  }

  if (!value) {
    return <p className="text-text-muted">N / A</p>
  }

  return (
    <p className="text-loss-focus">
      {value}
      <sup>{placement}</sup>
    </p>
  )
}

const TraderPage = () => {
  const [activeTab, setActiveTab] = useState<'Perps' | 'Spot'>('Perps')

  const wallet = useSettingsStore((s) => s.wallet)

  const { traderAddress } = useParams<{ traderAddress: string }>() //protocol???

  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys))
  )

  const aggregatedTierStats = useTierStatsQuery(traderAddress, null, Tier.ALL_TIME)
  const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)

  const { data: favoritesList } = useGetFavoritesList()

  const { mutateAsync: ceateUserMutation } = useCreateUserMutation()
  const { mutateAsync: createListMutation } = useAddFavoritesListMutation()
  const { mutateAsync: addUserToFavoritesListMutation } = useAddUserToFavoritesListMutation()
  const { mutateAsync: deleteUserToFavoritesListMutation } = useDeleteUserToFavoritesListMutation()

  const { isFavorite, listId } = useMemo(() => {
    if (!favoritesList) {
      return {
        listId: '',
        isFavorite: false,
      }
    }

    return {
      listId: favoritesList[0].id,
      isFavorite: favoritesList.some(({ list_users }) =>
        list_users.some((address) => address === traderAddress)
      ),
    }
  }, [favoritesList, traderAddress])

  const handleFavoritesClick = async () => {
    if (!wallet) {
      toast('Connect a wallet to proceed!')
      return
    }

    if (isFavorite) {
      await deleteUserToFavoritesListMutation({
        address: traderAddress,
        list_id: listId,
      })

      return
    }

    if (!favoritesList) {
      await ceateUserMutation()
      await createListMutation({ name: 'New List', favWalletAddress: traderAddress })
      return
    }

    await addUserToFavoritesListMutation({
      address: traderAddress,
      list_id: listId,
    })
  }

  return (
    <div className="flex size-full">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="flex h-full w-[70%] flex-col px-8 py-5">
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

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="group p-[10px]"
                  disabled={!wallet}
                  onClick={() => handleFavoritesClick()}
                >
                  <Star
                    size={20}
                    className={cn('stroke-text-muted group-hover:stroke-primary', {
                      ['fill-primary-light stroke-primary-light']: isFavorite,
                    })}
                  />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Add / Remove Favorite</p>
              </TooltipContent>
            </Tooltip>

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

      <div className="flex h-full w-[30%] flex-col border-l border-border-background">
        <Dropdown name="Rank">
          <div className="flex border-b border-border-background">
            <div className="flex flex-1 justify-between border-r border-border-background px-4 py-3">
              <p className="text-text-secondary">Platform</p>
              <div className="flex items-center gap-1">
                {protocol && (
                  <>
                    <Image
                      className="size-4 shrink-0 rounded-full"
                      src={MARKETS[protocol].image}
                      alt=""
                    />
                    <p>{MARKETS[protocol].name}</p>
                  </>
                )}
              </div>
            </div>
            <div className="flex flex-1 justify-between px-4 py-3">
              <p className="text-text-secondary">Total Traders</p>
              <p>{generalStatsQuery.data?.trader_comparisons.total_traders || 'N / A'}</p>
            </div>
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">PnL</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.pnl}
            />
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">ROI</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.roi}
            />
          </div>
          <div className="flex justify-between border-b border-border-background px-4 py-3">
            <p className="text-text-secondary">Win Rate</p>
            <RankingTag
              isLoading={generalStatsQuery.isLoading}
              value={generalStatsQuery.data?.trader_comparisons.win_rate}
            />
          </div>

          <div className="relative grid size-96 w-full flex-1 place-content-center">
            {generalStatsQuery.data ? (
              <>
                <div className="absolute left-1/2 top-1/2 size-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,_rgba(110,_122,_173,_0.3)_0%,_rgba(19,_21,_32,_0)_100%)]" />

                <PolarChart
                  data={[
                    {
                      //TODO
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.pnl /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'PNL',
                    },
                    {
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.roi /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'ROI',
                    },
                    {
                      value:
                        100 -
                        (generalStatsQuery.data.trader_comparisons.win_rate /
                          generalStatsQuery.data.trader_comparisons.total_traders) *
                          100,
                      label: 'Win Rate',
                    },
                  ]}
                />
              </>
            ) : (
              <Loading />
            )}
          </div>
        </Dropdown>

        <Dropdown name="Activity Feed">
          <ActivityFeed data={[]} isLoading={false} />
        </Dropdown>
      </div>
    </div>
  )
}

export default TraderPage
