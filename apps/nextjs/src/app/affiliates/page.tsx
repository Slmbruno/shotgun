"use client"

import { useState } from "react"
import Image from "next/image"
import { UserPlus } from "lucide-react"
import { parseAsStringEnum, useQueryState } from "nuqs"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import {
  useAffiliateFeesTimeseriesQuery,
  useAffiliateQuery,
  useAffiliateRegistrationsTimeseriesQuery,
  useAffiliateSummaryQuery,
  useAffiliateTransactionsTimeseriesQuery,
  useAffiliateVolumeTimeseriesQuery,
} from "@shotgun/hooks/affiliates"

import { Button, TabButton } from "../../components/ui"
import { GlobalReferralsTable, MyReferralsTable } from "./_components"
import EditAffiliateCodeDialog from "./_components/EditAffiliateCodeDialog"
import GraphCard from "./_components/GraphCard"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import { Card, CardContent } from "~/components/Card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ReferralTier, referralTierLabelMap } from "@shotgun/types/affiliates"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const tabs = ["Global Leaderboard", "My Referrals"] as const
type Tab = (typeof tabs)[number]

const ReferralsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("Global Leaderboard")

  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(ReferralTier)).withDefault(ReferralTier.MONTH)
  )

  const { formatCurrency } = useCurrencyFormatter()

  const authToken = useAccountStore((s) => s.authToken)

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

  const referralLink = `${window.location.host}/@${affiliateQuery.data?.affiliate_code ?? ""}`

  return (
    <div className="max-w-container mx-auto flex w-full flex-col lg:py-10">
      <h1 className="mb-8 text-2xl font-medium">Call your friends and get paid!</h1>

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
                <p className="text-muted-foreground">
                  Invite friends, earn 20% of their fees, and 10% from everyone they invite.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <p className="text-primary text-base font-semibold">{referralLink}</p>
                <EditAffiliateCodeDialog
                  affiliateCode={affiliateQuery.data?.affiliate_code ?? ""}
                />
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
            <CardContent className="grid grid-cols-4 gap-5">
              <Card className="col-span-3">
                <CardContent>
                  <p className="text-muted-foreground">Users Registered</p>
                  <p className="text-2xl font-semibold">
                    {affiliateSummaryQuery.data?.users_registered}
                  </p>
                </CardContent>
              </Card>

              <Card className="col-span-1">
                <CardContent>
                  <p className="text-muted-foreground">Total Trades</p>
                  <p className="text-2xl font-semibold">
                    {affiliateSummaryQuery.data?.total_orders}
                  </p>
                </CardContent>
              </Card>

              <Card className="col-span-3">
                <CardContent>
                  <p className="text-muted-foreground">Total Volume</p>
                  <p className="text-2xl font-semibold">
                    {formatCurrency(affiliateSummaryQuery.data?.total_volume)}
                  </p>
                </CardContent>
              </Card>

              <Card className="col-span-1">
                <CardContent>
                  <p className="text-muted-foreground">Total Fees</p>
                  <p className="text-2xl font-semibold">
                    {formatCurrency(affiliateSummaryQuery.data?.total_fees)}
                  </p>
                </CardContent>
              </Card>
            </CardContent>
          </Card>

          <Card className="col-span-1 overflow-visible!">
            <CardContent className="flex h-full flex-col justify-between">
              <p className="text-muted-foreground">Rewards</p>
              <div className="flex flex-col gap-7">
                <p className="text-destructive text-5xl font-semibold">0.21 SOL</p>
                <Button>Claim Rewards</Button>
              </div>

              <Image
                className="absolute -top-5 -right-5"
                src="/affiliates/lock&key.png"
                alt="lock & key"
                width={150}
                height={155}
                quality={100}
              />
            </CardContent>
          </Card>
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

        {activeTab === "Global Leaderboard" ? <GlobalReferralsTable /> : <MyReferralsTable />}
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

export default ReferralsPage
