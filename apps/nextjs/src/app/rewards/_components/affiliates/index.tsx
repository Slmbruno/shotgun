"use client"

import { useState } from "react"
import Image from "next/image"
import { UserPlus } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"
import { toast } from "sonner"

import {
  useAffiliateFeesTimeseriesQuery,
  useAffiliateQuery,
  useAffiliateRegistrationsTimeseriesQuery,
  useAffiliateSummaryQuery,
  useAffiliateTransactionsTimeseriesQuery,
  useAffiliateVolumeTimeseriesQuery,
} from "@shotgun/hooks/affiliates"

import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import { Card, CardContent } from "~/components/Card"
import { Button, TabButton } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ReferralTier, referralTierLabelMap } from "@shotgun/types/affiliates"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"
import ClaimRewardsCard from "./ClaimRewardsCard"
import EditAffiliateCodeDialog from "./EditAffiliateCodeDialog"
import GlobalReferralsTable from "./GlobalReferralsTable"
import GraphCard from "./GraphCard"
import MyReferralsTable from "./MyReferralsTable"

const tabs = ["Global Leaderboard", "My Referrals"] as const
type Tab = (typeof tabs)[number]

const Affiliates = () => {
  const [activeTab, setActiveTab] = useState<Tab>("Global Leaderboard")
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(ReferralTier)).withDefault(ReferralTier.MONTH)
  )
  const isDesktop = useIsDesktop()

  const authToken = useAccountStore((s) => s.authToken)

  const customCode = useAccountStore((s) => s.customCode)
  const affiliateQuery = useAffiliateQuery(apiBaseUrl, authToken ?? "")
  const affiliateSummaryQuery = useAffiliateSummaryQuery(apiBaseUrl)
  const registrationsTimeseriesQuery = useAffiliateRegistrationsTimeseriesQuery(apiBaseUrl, {
    tier,
  })
  const transactionsTimeseriesQuery = useAffiliateTransactionsTimeseriesQuery(apiBaseUrl, {
    tier,
  })
  const volumeTimeseriesQuery = useAffiliateVolumeTimeseriesQuery(apiBaseUrl, { tier })
  const feesTimeseriesQuery = useAffiliateFeesTimeseriesQuery(apiBaseUrl, { tier })

  const referralLink = `${env.NEXT_PUBLIC_LANDING_URL}/@${affiliateQuery.data?.affiliate_code ?? ""}`

  if (isDesktop) {
    return (
      <div className="flex h-full flex-col gap-5">
        <div className="flex flex-col gap-5">
          <Card>
            <CardContent className="flex-row justify-between">
              <div className="flex items-center gap-5">
                <div className="bg-foreground/10 flex w-fit items-center rounded-lg p-3">
                  <UserPlus className="stroke-primary size-6" />
                </div>
                <div>
                  <p className="text-base font-medium">
                    Share this link with your friends & get paid.
                  </p>
                  <p className="text-foreground-tertiary">
                    Invite friends, earn 25% of their fees, and 10% from everyone they invite.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                  <p className="text-primary text-base font-semibold">{`shotgun.fun/@${affiliateQuery.data?.affiliate_code ?? ""}`}</p>
                  {!customCode && <EditAffiliateCodeDialog />}
                </div>
                <Button
                  variant="execution"
                  onClick={async () => {
                    await navigator.clipboard.writeText(referralLink)
                    toast.success("Referral link copied to clipboard")
                  }}
                >
                  Copy Referral
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-4 gap-5">
            <Card className="col-span-3">
              <CardContent className="grid h-full grid-cols-4 gap-5">
                <Card className="col-span-3">
                  <CardContent className="h-full">
                    <p className="text-foreground-tertiary">Users Registered</p>
                    <p className="text-2xl font-semibold">
                      {affiliateSummaryQuery.data?.users_registered}
                    </p>
                  </CardContent>
                </Card>

                <Card className="col-span-1">
                  <CardContent className="h-full">
                    <p className="text-foreground-tertiary">Total Trades</p>
                    <p className="text-2xl font-semibold">
                      {affiliateSummaryQuery.data?.total_orders}
                    </p>
                  </CardContent>
                </Card>

                <Card className="col-span-3">
                  <CardContent className="h-full">
                    <p className="text-foreground-tertiary">Total Volume</p>
                    <p className="text-2xl font-semibold">
                      <span className="flex items-center gap-2">
                        {formatAmount(affiliateSummaryQuery.data?.total_volume ?? 0)}
                        <Image src="/Solana.svg" alt="SOL" width={24} height={24} />
                      </span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="col-span-1">
                  <CardContent className="h-full">
                    <p className="text-foreground-tertiary">Total Fees</p>
                    <p className="text-2xl font-semibold">
                      <span className="flex items-center gap-2">
                        {formatAmount(affiliateSummaryQuery.data?.total_fees ?? 0)}
                        <Image src="/Solana.svg" alt="SOL" width={24} height={24} />
                      </span>
                    </p>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>

            <ClaimRewardsCard type="affiliate" />
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 px-2 lg:mb-5">
          <div className="flex gap-2">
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
          <div className="h-[706px]">
            {activeTab === "Global Leaderboard" ? <GlobalReferralsTable /> : <MyReferralsTable />}
          </div>
        </div>

        <AuthProtectionOverlay>
          <div className="mt-10 mb-5 flex items-center justify-between">
            <h1 className="text-2xl font-medium">Your Stats</h1>

            {/* TODO: TIER SELECT PER CHART */}
            <Select defaultValue={tier} onValueChange={(val) => setTier(val as ReferralTier)}>
              <SelectTrigger className="lg:w-[150px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ReferralTier).map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {referralTierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
            <GraphCard title="Users Registered" query={registrationsTimeseriesQuery} />
            <GraphCard title="Total Trades" query={transactionsTimeseriesQuery} />
            <GraphCard title="Total Volume" query={volumeTimeseriesQuery} />
            <GraphCard title="Total Earnings" query={feesTimeseriesQuery} />
          </div>
        </AuthProtectionOverlay>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col gap-6 overflow-auto px-2 py-4">
      <div className="flex flex-col gap-2 p-2">
        <Card>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center gap-5">
              <div>
                <p className="text-base font-medium">
                  Share this link with your friends & get paid.
                </p>
                <p className="text-foreground-tertiary">
                  Invite friends, earn 20% of their fees, and 10% from everyone they invite.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <p className="text-primary font-semibold lg:text-base">
                shotgun.fun/@${affiliateQuery.data?.affiliate_code ?? ""}
              </p>
              {!customCode && <EditAffiliateCodeDialog />}
            </div>

            <Button
              variant="execution"
              className="w-full"
              onClick={async () => {
                await navigator.clipboard.writeText(referralLink)
                toast.success("Referral link copied to clipboard")
              }}
            >
              Copy Referral Link
            </Button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-2">
          <Card>
            <CardContent>
              <p className="text-foreground-tertiary">Users Registered</p>
              <p className="text-2xl font-semibold">
                {affiliateSummaryQuery.data?.users_registered}
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-1">
            <CardContent>
              <p className="text-foreground-tertiary">Total Trades</p>
              <p className="text-2xl font-semibold">{affiliateSummaryQuery.data?.total_orders}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-foreground-tertiary">Total Volume</p>
              <p className="text-2xl font-semibold">
                <span className="flex items-center gap-2">
                  <Image src="/Solana.svg" alt="SOL" width={24} height={24} />
                  {formatAmount(affiliateSummaryQuery.data?.total_volume ?? 0)}
                </span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-foreground-tertiary">Total Fees</p>
              <p className="text-2xl font-semibold">
                <span className="flex items-center gap-2">
                  <Image src="/Solana.svg" alt="SOL" width={24} height={24} />
                  {formatAmount(affiliateSummaryQuery.data?.total_fees ?? 0)}
                </span>
              </p>
            </CardContent>
          </Card>
        </div>

        <ClaimRewardsCard type="affiliate" />
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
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
        <div className="h-[448px]">
          {activeTab === "Global Leaderboard" ? <GlobalReferralsTable /> : <MyReferralsTable />}
        </div>
      </div>

      <AuthProtectionOverlay>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-medium">Your Stats</h1>

            {/* TODO: TIER SELECT PER CHART */}
            <Select defaultValue={tier} onValueChange={(val) => setTier(val as ReferralTier)}>
              <SelectTrigger className="lg:w-[150px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ReferralTier).map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {referralTierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <GraphCard title="Users Registered" query={registrationsTimeseriesQuery} />
          <GraphCard title="Total Trades" query={transactionsTimeseriesQuery} />
          <GraphCard title="Total Volume" query={volumeTimeseriesQuery} />
          <GraphCard title="Total Earnings" query={feesTimeseriesQuery} />
        </div>
      </AuthProtectionOverlay>
    </div>
  )
}

export default Affiliates
