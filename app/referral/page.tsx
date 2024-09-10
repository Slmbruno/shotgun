'use client'

import Head from 'next/head'
import { Copy } from 'react-feather'
import { useMemo, useState } from 'react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import useReferralStatsQuery from './hooks/useReferralStatsQuery'
import useGetUserAccount from '../traders/Favorites/useGetUserAccount'
import useReferralTimeSeriesQuery from './hooks/useReferralTimeSeriesQuery'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectTrigger,
  SelectContent,
} from '../../components/ui/Select'
import Loading from '../loading'
import ReferralsChart from './ReferralsChart'
import MyReferralsTable from './MyReferralsTable'
import GlobalReferralsTable from './GlobalReferralsTable'
import { Skeleton, TabButton } from '../../components/ui'

import { copyClipboard } from '../../utils'
import { Tier, tierLabelMap } from '../../types'
import { formatAmount } from '../../utils/format'
import { useSettingsStore } from '../../stores'

const GraphCard = ({
  title,
  subtitle,
  isLoading,
  children,
}: {
  title: string
  isLoading: boolean
  subtitle: string
  children?: React.ReactNode
}) => (
  <div className="flex flex-col rounded-2xl border border-border-background p-4">
    <h2 className="mb-2 text-base">{title}</h2>
    <p className="mb-6 text-text-secondary">{subtitle}</p>

    <div className="grid h-[400px] place-content-center">
      {isLoading ? <Loading /> : <>{children}</>}
    </div>
  </div>
)

const StatsCard = ({
  title,
  value,
  isLoading,
  format,
}: {
  title: string
  isLoading: boolean
  value?: number
  format?: boolean
}) => (
  <div className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
    <p className="text-base">{title}</p>

    {isLoading ? (
      <Skeleton className="flex h-8 w-20" />
    ) : (
      <p className="text-2xl font-semibold text-primary-light">
        {formatAmount(value, { decimals: format ? 2 : 0 })}
      </p>
    )}
  </div>
)

const tabs = ['Global Referral System', 'My Referrals'] as const
type Tab = (typeof tabs)[number]

export type ReferralSeriesData = {
  date: number
  tier1: number
  tier2: number
  total: number
}

const Referral = () => {
  const [activeTab, setActiveTab] = useState<Tab>('Global Referral System')

  const [tier, setTier] = useQueryState(
    'tier',
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  const wallet = useSettingsStore((s) => s.wallet)

  const userAccountQuery = useGetUserAccount(wallet?.address)
  const referralStatsQuery = useReferralStatsQuery()
  const referralTimeSeriesQuery = useReferralTimeSeriesQuery(tier)

  const { usersTimeSeries, ordersTimeSeries, volumeTimeSeries, pointsTimeSeries } = useMemo(() => {
    const usersTimeSeries: ReferralSeriesData[] = []
    const ordersTimeSeries: ReferralSeriesData[] = []
    const volumeTimeSeries: ReferralSeriesData[] = []
    const pointsTimeSeries: ReferralSeriesData[] = []

    referralTimeSeriesQuery.data?.forEach((entry) => {
      usersTimeSeries.push({
        date: entry.date,
        tier1: entry.t1_daily_users,
        tier2: entry.t2_daily_users,
        total: entry.t1_total_users + entry.t2_total_users,
      })

      ordersTimeSeries.push({
        date: entry.date,
        tier1: entry.t1_daily_orders,
        tier2: entry.t2_daily_orders,
        total: entry.t1_total_orders + entry.t2_total_orders,
      })

      volumeTimeSeries.push({
        date: entry.date,
        tier1: entry.t1_daily_volume,
        tier2: entry.t2_daily_volume,
        total: entry.t1_total_volume + entry.t2_total_volume,
      })

      pointsTimeSeries.push({
        date: entry.date,
        tier1: entry.t1_daily_points,
        tier2: entry.t2_daily_points,
        total: entry.t1_total_points + entry.t2_total_points,
      })
    })

    return { usersTimeSeries, ordersTimeSeries, volumeTimeSeries, pointsTimeSeries }
  }, [referralTimeSeriesQuery.data])

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL

  const referralLink = `${baseUrl}/overview?referral=${userAccountQuery.data?.referral_link || ''}`

  return (
    <div className="mx-auto flex w-full flex-col px-4 py-10 lg:px-0" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Traders</title>
      </Head>

      <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row">
        <div className="flex-1">
          <h1 className="mb-3 text-2xl font-semibold">Referral Center</h1>
          <p className="text-text-secondary">
            {`You will receive 10% of referred users taker fees, less any fee discount they receive. Referral rewards apply for a user's first $1B in volume and referral discounts apply for a user's first $25M in volume.`}
          </p>
        </div>

        <div className="flex flex-1 justify-end">
          <div className="w-full max-w-[500px]">
            <p className="mb-3 text-base">Share your referral link:</p>

            <button
              onClick={() => copyClipboard(referralLink)}
              className="flex w-full items-center justify-between rounded-xl border border-border-secondary bg-[#171925] px-4 py-[10px]"
            >
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <p className="truncate text-base">{referralLink}</p>
              )}
              <Copy size={24} className="shrink-0 stroke-primary" />
            </button>
          </div>
        </div>
      </div>

      <h3 className="mb-4 text-base font-semibold text-text-secondary">Total Stats</h3>

      <div className="mb-6 flex flex-wrap gap-6">
        <StatsCard
          title="Users Registered"
          value={referralStatsQuery.data?.total_users}
          isLoading={referralStatsQuery.isLoading}
        />
        <StatsCard
          title="Total Orders"
          value={referralStatsQuery.data?.total_orders}
          isLoading={referralStatsQuery.isLoading}
        />
        <StatsCard
          format
          title="Total Volume"
          value={referralStatsQuery.data?.total_volume}
          isLoading={referralStatsQuery.isLoading}
        />
        <StatsCard
          format
          title="Total earning/points"
          value={referralStatsQuery.data?.total_points}
          isLoading={referralStatsQuery.isLoading}
        />
      </div>

      <div className="mb-4 flex justify-end">
        <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GraphCard
          title="Users Registered"
          isLoading={referralTimeSeriesQuery.isLoading}
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <ReferralsChart data={usersTimeSeries} />
        </GraphCard>

        <GraphCard
          title="Total Orders"
          isLoading={referralTimeSeriesQuery.isLoading}
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <ReferralsChart data={ordersTimeSeries} />
        </GraphCard>

        <GraphCard
          title="Total Volume"
          isLoading={referralTimeSeriesQuery.isLoading}
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <ReferralsChart data={volumeTimeSeries} />
        </GraphCard>

        <GraphCard
          title="Total Earnings/Points"
          isLoading={referralTimeSeriesQuery.isLoading}
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <ReferralsChart data={pointsTimeSeries} />
        </GraphCard>
      </div>

      <div className="my-10 h-px w-full flex-1 bg-border-background" />

      <div className="mb-5 flex gap-2">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      {activeTab === 'Global Referral System' ? <GlobalReferralsTable /> : <MyReferralsTable />}
    </div>
  )
}

export default Referral
