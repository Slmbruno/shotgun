"use client"

import { useState } from "react"
import Head from "next/head"
import { UseQueryResult } from "@tanstack/react-query"
import { parseAsStringEnum, useQueryState } from "nuqs"

import {
  useAffiliateQuery,
  useReferralStatsQuery,
  useUserRegistersTimeSeriesQuery,
  useUserTotalFeesTimeSeriesQuery,
  useUserTotalVolumeTimeSeriesQuery,
  useUserTransactionsTimeSeriesQuery,
} from "@shotgun/hooks/referrals"

import { Skeleton, TabButton } from "../../components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select"
import { GlobalReferralsTable, MyReferralsTable } from "./_components"
import ReferralsChart from "./_components/ReferralsChart"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"
import LoginButton from "~/components/LoginButton"
import CopyButton from "~/components/ui/CopyButton"

import { Tier, tierLabelMap } from "@shotgun/types"
import { ReferralTimeSeries } from "@shotgun/types/referrals"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const Card2 = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex flex-col overflow-hidden rounded-xl border border-white/[0.03] bg-white/[0.02] px-4 py-3">
      {children}
    </div>
  )
}

const GraphCard = ({
  title,
  subtitle,
  query,
}: {
  title: string
  query: UseQueryResult<ReferralTimeSeries[], Error>
  subtitle: string
}) => (
  <Card2>
    <h2 className="mb-2 lg:text-base">{title}</h2>
    <p className="text-muted-foreground mb-4 text-xs lg:mb-6 lg:text-sm">{subtitle}</p>

    <div className="grid h-[400px] place-content-center">
      {query.isLoading ? <Loader contained /> : <ReferralsChart data={query.data} />}
    </div>
  </Card2>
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
  <Card2>
    <p className="text-xs lg:text-base">{title}</p>

    {isLoading ? (
      <Skeleton className="flex h-8 w-20" />
    ) : (
      <p className="text-sm font-medium lg:text-xl">
        {formatAmount(value, { decimals: format ? 2 : 0 })}
      </p>
    )}
  </Card2>
)

const tabs = ["Global Referral System", "My Referrals"] as const
type Tab = (typeof tabs)[number]

const ReferralsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("Global Referral System")

  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_WEEKS)
  )
  const authToken = useAccountStore((s) => s.authToken)

  const affiliateQuery = useAffiliateQuery(apiBaseUrl)
  const userTotalStatsQuery = useReferralStatsQuery(apiBaseUrl)
  const usersTimeSeriesQuery = useUserRegistersTimeSeriesQuery(apiBaseUrl, { tier })
  const ordersTimeSeriesQuery = useUserTransactionsTimeSeriesQuery(apiBaseUrl, { tier })
  const volumeTimeSeriesQuery = useUserTotalVolumeTimeSeriesQuery(apiBaseUrl, { tier })
  const pointsTimeSeriesQuery = useUserTotalFeesTimeSeriesQuery(apiBaseUrl, { tier })

  const referralLink = `${window.location.origin}?referral_code=${affiliateQuery.data?.affiliate_code ?? ""}`

  return (
    <div className="max-w-container mx-auto flex w-full flex-col lg:py-10">
      <Head>
        <title>Referrals</title>
      </Head>

      <div className="flex flex-col justify-between lg:flex-row lg:gap-6">
        <div className="flex-1 p-4 lg:p-0">
          <h1 className="mb-3 hidden text-lg font-semibold lg:block lg:text-2xl">
            Referral Center
          </h1>

          <p className="text-muted-foreground text-xs lg:text-sm">
            You will receive 10% of referred users' taker fees, less any fee discount they receive.
            Referral rewards apply for a user's first $1B in volume and referral discounts apply for
            a user's first $25M in volume.
          </p>
        </div>

        <div className="flex flex-1 justify-end">
          <Card className="from-primary/0 to-primary/10 w-fit bg-gradient-to-br">
            <CardContent className="p-5!">
              <div className="flex w-[225px] flex-col gap-2">
                <p className="text-xs font-medium lg:text-sm">
                  {authToken ? "Share your referral link:" : "Get your referral link:"}
                </p>
                {authToken ? (
                  <div className="border-primary flex w-full items-center justify-between gap-4 rounded-md border p-2">
                    {affiliateQuery.isLoading ? (
                      <Skeleton className="h-6 w-60" />
                    ) : (
                      <p className="text-muted-foreground truncate text-xs lg:text-base">
                        {referralLink}
                      </p>
                    )}

                    <CopyButton text={referralLink} className="text-primary!" />
                  </div>
                ) : (
                  <LoginButton />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-9 flex gap-2 p-4 lg:mb-5 lg:p-0">
        {tabs.map((tab) => (
          <TabButton
            secondary
            key={tab}
            active={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </TabButton>
        ))}
      </div>

      {activeTab === "Global Referral System" ? <GlobalReferralsTable /> : <MyReferralsTable />}

      <div className="relative mt-12">
        <AuthProtectionOverlay>
          <h3 className="text-muted-foreground mb-4 font-semibold lg:text-base">Total Stats</h3>

          <div className="grid grid-cols-2 gap-6 lg:mb-6 lg:grid-cols-4">
            <StatsCard
              title="Users Registered"
              value={userTotalStatsQuery.data?.users_registered}
              isLoading={userTotalStatsQuery.isLoading}
            />
            <StatsCard
              title="Total Orders"
              value={userTotalStatsQuery.data?.total_orders}
              isLoading={userTotalStatsQuery.isLoading}
            />
            <StatsCard
              format
              title="Total Volume"
              value={userTotalStatsQuery.data?.total_volume}
              isLoading={userTotalStatsQuery.isLoading}
            />
            <StatsCard
              format
              title="Total Fees"
              value={userTotalStatsQuery.data?.total_fees}
              isLoading={userTotalStatsQuery.isLoading}
            />
          </div>

          <div className="mb-4 flex justify-end p-4 lg:p-0">
            <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
              <SelectTrigger className="lg:w-[150px]">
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

          <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-5">
            <GraphCard
              title="Users Registered"
              query={usersTimeSeriesQuery}
              subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
            />
            <GraphCard
              title="Total Orders"
              query={ordersTimeSeriesQuery}
              subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
            />
            <GraphCard
              title="Total Volume"
              query={volumeTimeSeriesQuery}
              subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
            />
            <GraphCard
              title="Total Earnings/Points"
              query={pointsTimeSeriesQuery}
              subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
            />
          </div>
        </AuthProtectionOverlay>
      </div>
    </div>
  )
}

export default ReferralsPage
