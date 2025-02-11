import React, { useMemo, useState } from "react"
import { ActivityIndicator, ScrollView, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useReferralStatsQuery, useReferralTimeSeriesQuery } from "@shotgun/hooks/referrals"

import CopyButton from "~/components/CopyButton"
import TabButton from "~/components/TabButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Skeleton } from "~/components/ui/skeleton"
import { Text } from "~/components/ui/text"

import { Tier, tierLabelMap } from "@shotgun/types"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import GlobalReferralsTable from "~/Referrals/GlobalReferralsTable"
import MyReferralsTable from "~/Referrals/MyReferralsTable"
import ReferralsChart from "~/Referrals/ReferralsChart"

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
  <View className="rounded-2xl border-border-background p-4">
    <Text className="mb-2">{title}</Text>
    <Text className="mb-4 text-xs text-text-secondary">{subtitle}</Text>

    <View className="h-[400px]">
      {isLoading ? <ActivityIndicator size="large" color="#5C7CED" /> : <>{children}</>}
    </View>
  </View>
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
  <View className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
    <Text className="text-xs">{title}</Text>

    {isLoading ? (
      <Skeleton className="h-8 w-20 flex-row" />
    ) : (
      <Text className="text-sm font-semibold text-primary">
        {formatAmount(value, { decimals: format ? 2 : 0 })}
      </Text>
    )}
  </View>
)

const tabs = ["Global Referral System", "My Referrals"] as const
type Tab = (typeof tabs)[number]

export type ReferralSeriesData = {
  date: number
  tier1: number
  tier2: number
  total: number
}

const Referral = () => {
  const [activeTab, setActiveTab] = useState<Tab>("Global Referral System")

  const [tier, setTier] = useState(Tier.TWO_WEEKS)

  const headerHeight = useHeaderHeight()

  const wallet = useAccountStore((s) => s.wallet)

  const referralStatsQuery = useReferralStatsQuery(apiBaseUrl)
  const referralTimeSeriesQuery = useReferralTimeSeriesQuery(apiBaseUrl, { tier })

  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl, { newAddress: wallet?.address })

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

  const referralLink = `?referral=${userAccountQuery.data?.referral_link ?? ""}`

  return (
    <ScrollView
      className="h-full bg-background"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <View className="justify-between">
        <View className="flex-1 p-4">
          <Text className="mb-3 hidden text-lg font-semibold">Referral Center</Text>

          <Text className="l text-xs text-text-secondary">
            {`You will receive 10% of referred users taker fees, less any fee discount they receive. Referral rewards apply for a user's first $1B in volume and referral discounts apply for a user's first $25M in volume.`}
          </Text>
        </View>

        <View className="flex-1 flex-row p-4">
          <View className="w-full max-w-[500px]">
            <Text className="mb-3 text-xs">Share your referral link:</Text>

            <View className="w-full flex-row items-center justify-between rounded-xl border border-border-secondary bg-gradient-to-r from-white/[0.04] to-white/10 px-4 py-[10px] hover:bg-white/5">
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <Text className="truncate text-xs text-text-secondary">{referralLink}</Text>
              )}

              <CopyButton text={referralLink} />
            </View>
          </View>
        </View>
      </View>

      <View className="p-4">
        <Text className="mb-4 font-semibold text-text-secondary">Total Stats</Text>

        <View className="gap-6">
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
            title="Total Earnings"
            value={referralStatsQuery.data?.total_points}
            isLoading={referralStatsQuery.isLoading}
          />
        </View>
      </View>

      <View className="flex-row justify-end p-4">
        <Select
          defaultValue={{ value: tier, label: tier }}
          onValueChange={(val) => setTier(val?.value as Tier)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry} label={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </View>

      <View>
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
      </View>

      <View className="flex-row gap-2 p-4">
        {tabs.map((tab) => (
          <TabButton key={tab} active={activeTab === tab} onPress={() => setActiveTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </View>

      {activeTab === "Global Referral System" ? <GlobalReferralsTable /> : <MyReferralsTable />}
    </ScrollView>
  )
}

export default Referral
