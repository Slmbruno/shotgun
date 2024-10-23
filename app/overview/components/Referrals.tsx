import React from "react"
import { Copy } from "lucide-react"

import useGetUserAccount from "~/app/traders/hooks/favorites/useGetUserAccount"
import ConnectButton from "../../../components/ConnectButton"
import { Separator, Skeleton } from "../../../components/ui"
import { useCurrencyFormatter } from "../../../hooks"
import { useSettingsStore } from "../../../stores"
import { copyClipboard } from "../../../utils"
import useReferralStatsQuery from "../../referral/hooks/useReferralStatsQuery"

const Referrals = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  const referralQuery = useReferralStatsQuery()
  const userAccountQuery = useGetUserAccount(wallet?.address)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <>
      {wallet ? (
        <div className="flex h-full flex-col">
          <div className="w-full p-4 py-3">
            <p className="mb-3 text-xs lg:text-base">Share your referral link:</p>

            <button
              disabled={userAccountQuery.isLoading}
              onClick={() => copyClipboard(userAccountQuery.data?.referral_link || "")}
              className="flex w-full items-center justify-between rounded-xl border border-border-secondary bg-[#171925] px-4 py-[10px]"
            >
              {userAccountQuery.isLoading ? (
                <Skeleton className="h-6 w-60" />
              ) : (
                <p className="truncate text-xs text-text-secondary lg:text-base">
                  {userAccountQuery.data?.referral_link}
                </p>
              )}
              <Copy className="size-4 shrink-0 stroke-primary lg:size-6" />
            </button>
          </div>

          <Separator />

          <div className="flex justify-between border-b border-border-background p-3">
            <p className="text-text-secondary">Total Volume</p>
            <p>{formatCurrency(referralQuery.data?.total_volume || "")}</p>
          </div>

          <div className="flex border-b border-border-background">
            <div className="flex flex-1 justify-between border-r border-border-background p-3">
              <p className="text-text-secondary">Users</p>
              <p>{referralQuery.data?.total_users}</p>
            </div>
            <div className="flex flex-1 justify-between border-r border-border-background p-3">
              <p className="text-text-secondary">Trades</p>
              <p>{referralQuery.data?.total_orders}</p>
            </div>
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
