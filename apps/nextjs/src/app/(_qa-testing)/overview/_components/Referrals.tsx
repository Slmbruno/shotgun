import React from "react"

import { useCurrencyFormatter } from "../../../hooks"
import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useReferralStatsQuery } from "@shotgun/hooks/referrals"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import ConnectButton from "../../../components/ConnectButton"
import { Separator, Skeleton } from "../../../components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { useAccountStore } from "@shotgun/zustand"

import { shotgunApiBaseUrl } from "~/constants"

const Referrals = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const referralQuery = useReferralStatsQuery(apiBaseUrl)
  const userAccountQuery = useGetUserAccountQuery(shotgunApiBaseUrl)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <>
      {wallet ? (
        <div className="flex h-full flex-col">
          <div className="w-full p-4 py-3">
            <p className="mb-3 text-xs lg:text-sm">Share your referral link:</p>

            <div className="flex w-full items-center justify-between rounded-xl border border-border-secondary bg-gradient-to-r from-white/[0.04] to-white/10 px-4 py-2 hover:bg-white/5">
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <p className="truncate text-xs text-text-secondary lg:text-base">
                  {userAccountQuery.data?.referral_link}
                </p>
              )}

              <CopyButton text={userAccountQuery.data?.referral_link ?? ""} />
            </div>
          </div>

          <Separator />

          <div className="flex justify-between p-3">
            <p className="text-text-secondary">Total Volume</p>
            <p>{formatCurrency(referralQuery.data?.total_volume ?? "")}</p>
          </div>

          <div className="flex justify-between border-r border-border-background p-3">
            <p className="text-text-secondary">Users</p>
            <p>{referralQuery.data?.total_users}</p>
          </div>

          <div className="flex justify-between border-r border-border-background p-3">
            <p className="text-text-secondary">Trades</p>
            <p>{referralQuery.data?.total_orders}</p>
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center">
          <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
          <ConnectButton />
        </div>
      )}
    </>
  )
}

export default Referrals
