"use client"

import { useState } from "react"

import { useAffiliateQuery } from "@shotgun/hooks/referrals"

import { Skeleton, TabButton } from "../../components/ui"
import { GlobalReferralsTable, MyReferralsTable } from "./_components"
import { Card, CardContent } from "~/components/Card"
import LoginDialog from "~/components/LoginDialog"
import CopyButton from "~/components/ui/CopyButton"

import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const tabs = ["Global Referral System", "My Referrals"] as const
type Tab = (typeof tabs)[number]

const ReferralsPage = () => {
  const [activeTab, setActiveTab] = useState<Tab>("Global Referral System")

  const authToken = useAccountStore((s) => s.authToken)

  const affiliateQuery = useAffiliateQuery(apiBaseUrl, authToken ?? "")

  const referralLink = `${window.location.origin}?referral_code=${affiliateQuery.data?.affiliate_code ?? ""}`

  return (
    <div className="max-w-container mx-auto flex w-full flex-col lg:py-10">
      <div className="mt-3 flex flex-col justify-between gap-5 px-4 lg:mt-0 lg:flex-row lg:gap-6">
        <div className="flex-1 lg:p-0">
          <h1 className="mb-4 text-lg font-semibold lg:mb-7 lg:px-0 lg:text-2xl">
            Referral Center
          </h1>

          <p className="text-muted-foreground text-xs lg:text-sm">
            You will receive 10% of referred users' taker fees, less any fee discount they receive.
            Referral rewards apply for a user's first $1B in volume and referral discounts apply for
            a user's first $25M in volume.
          </p>
        </div>

        <div className="flex flex-1 lg:justify-end">
          <Card className="from-primary/0 to-primary/10 w-full bg-gradient-to-br lg:w-fit">
            <CardContent className="p-5!">
              <div className="flex w-full flex-col gap-2 lg:w-[225px]">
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
                  <LoginDialog />
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-2 px-2 lg:mb-5">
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

        {activeTab === "Global Referral System" ? <GlobalReferralsTable /> : <MyReferralsTable />}
      </div>
    </div>
  )
}

export default ReferralsPage
