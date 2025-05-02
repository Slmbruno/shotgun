import React, { useState } from "react"
import { ScrollView, View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useReferralStatsQuery } from "@shotgun/hooks/referrals"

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

import { perpsApiBaseUrl } from "~/constants"
import GlobalReferralsTable from "~/Referrals/GlobalReferralsTable"
import MyReferralsTable from "~/Referrals/MyReferralsTable"

// const GraphCard = ({
//   title,
//   subtitle,
//   isLoading,
//   children,
// }: {
//   title: string
//   isLoading: boolean
//   subtitle: string
//   children?: React.ReactNode
// }) => (
//   <View className="rounded-2xl border-border-background p-4">
//     <Text className="mb-2">{title}</Text>
//     <Text className="mb-4 text-xs text-muted-foreground">{subtitle}</Text>

//     <View className="h-[400px]">
//       {isLoading ? <ActivityIndicator size="large" color="#5C7CED" /> : <>{children}</>}
//     </View>
//   </View>
// )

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
  <View className="border-border-background flex-1 rounded-[10px] border px-4 py-3">
    <Text className="text-xs">{title}</Text>

    {isLoading ? (
      <Skeleton className="h-8 w-20 flex-row" />
    ) : (
      <Text className="text-primary text-sm font-semibold">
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

  const referralStatsQuery = useReferralStatsQuery(perpsApiBaseUrl)
  // const referralTimeSeriesQuery = useReferralTimeSeriesQuery(perpsApiBaseUrl, { tier })

  const userAccountQuery = useGetUserAccountQuery(perpsApiBaseUrl)

  // const referralLink = `?referral_code=${userAccountQuery.data?.referral_link ?? ""}`

  return (
    <ScrollView
      className="bg-background h-full"
      contentContainerStyle={{ paddingTop: headerHeight, paddingBottom: 100 }}
    >
      <View className="justify-between">
        <View className="flex-1 p-4">
          <Text className="mb-3 hidden text-lg font-semibold">Referral Center</Text>

          <Text className="text-muted-foreground text-xs">
            {`You will receive 10% of referred users taker fees, less any fee discount they receive. Referral rewards apply for a user's first $1B in volume and referral discounts apply for a user's first $25M in volume.`}
          </Text>
        </View>

        <View className="flex-1 flex-row p-4">
          <View className="w-full max-w-[500px]">
            <Text className="mb-3 text-xs">Share your referral link:</Text>

            <View className="border-border-secondary w-full flex-row items-center justify-between rounded-xl border bg-linear-to-r from-white/[0.04] to-white/10 px-4 py-[10px] hover:bg-white/5">
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <Text className="text-muted-foreground truncate text-xs"></Text>
              )}

              {/* <CopyButton text={referralLink} /> */}
            </View>
          </View>
        </View>
      </View>

      <View className="p-4">
        <Text className="text-muted-foreground mb-4 font-semibold">Total Stats</Text>

        <View className="gap-6">
          <StatsCard
            title="Users Registered"
            value={referralStatsQuery.data?.users_registered}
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
            value={referralStatsQuery.data?.total_fees}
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
        {/* <GraphCard
          title="Users Registered"
          isLoading={referralTimeSeriesQuery.isLoading}
          subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
        >
          <ReferralsChart data={usersTimeSeries} />
        </GraphCard> */}
        {/* 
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
        </GraphCard> */}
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
