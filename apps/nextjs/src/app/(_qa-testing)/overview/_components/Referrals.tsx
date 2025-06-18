import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useAffiliateSummaryQuery } from "@shotgun/hooks/affiliates"

import LoginDialog from "~/components/LoginDialog"
import { Separator, Skeleton } from "~/components/ui"

import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const Referrals = () => {
  const activeWallet = useAccountStore((s) => s.activeWallets)

  const referralQuery = useAffiliateSummaryQuery(apiBaseUrl)
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <>
      {activeWallet.length > 0 ? (
        <div className="flex h-full flex-col">
          <div className="w-full p-4 py-3">
            <p className="mb-3 text-xs lg:text-sm">Share your referral link:</p>

            <div className="border-border-secondary flex w-full items-center justify-between rounded-xl border bg-linear-to-r from-white/[0.04] to-white/10 px-4 py-2 hover:bg-white/5">
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <p className="text-muted-foreground truncate text-xs lg:text-base">
                  {/* {userAccountQuery.data?.refferal_link} */}
                </p>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex justify-between p-3">
            <p className="text-muted-foreground">Total Volume</p>
            <p>{formatCurrency(referralQuery.data?.total_volume ?? "")}</p>
          </div>

          <div className="border-border-background flex justify-between border-r p-3">
            <p className="text-muted-foreground">Users</p>
            <p>{referralQuery.data?.users_registered}</p>
          </div>

          <div className="border-border-background flex justify-between border-r p-3">
            <p className="text-muted-foreground">Trades</p>
            <p>{referralQuery.data?.total_orders}</p>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center">
          <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
          <LoginDialog />
        </div>
      )}
    </>
  )
}

export default Referrals
