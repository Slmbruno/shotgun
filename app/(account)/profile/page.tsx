"use client"

import React from "react"
import Link from "next/link"
import { ArrowUpRight, CheckCircle, CircleOff } from "lucide-react"

import { useReferralStatsQuery } from "~/app/referral/hooks"
import { useCurrencyFormatter } from "~/hooks"

import DepositDialog from "../_components/DepositDialog"
import EditUsernameDialog from "../_components/EditUsernameDialog"
import Card from "~/components/Card"
import Identicon from "~/components/Identicon"
import { Button, Skeleton, Switch } from "~/components/ui"

import { useAccountStore } from "~/stores"
import { formatAddress, formatAmount } from "~/utils/format"

//TODO: duplicated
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
    <p className="text-xs lg:text-base">{title}</p>

    {isLoading ? (
      <Skeleton className="flex h-8 w-20" />
    ) : (
      <p className="text-sm font-semibold text-primary lg:text-2xl">
        {formatAmount(value, { decimals: format ? 2 : 0 })}
      </p>
    )}
  </div>
)

const ProfilePage = () => {
  const wallet = useAccountStore((s) => s.wallet)
  const wallets = useAccountStore((s) => s.wallets)
  const username = useAccountStore((s) => s.username)

  const { formatCurrency } = useCurrencyFormatter()

  const referralStatsQuery = useReferralStatsQuery()

  if (!wallet) {
    return <p>Connect a Wallet</p>
  }

  const hasChanged = false // TODO

  return (
    <>
      <div className="flex w-full flex-col gap-10 rounded-3xl bg-white/[0.02] p-6">
        <div className="flex gap-10">
          <div className="flex flex-1 flex-col justify-between">
            <div className="flex items-center gap-5">
              <Identicon size={120} string={wallet?.address || ""} />

              <div className="w-full">
                <div className="flex items-center justify-between">
                  {username && <h1 className="text-2xl">{username}</h1>}
                  <EditUsernameDialog />
                </div>

                <h2 className="text-xl text-text-secondary">{formatAddress(wallet?.address)}</h2>

                <p className="text-base text-primary">Standard</p>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <p className="text-4xl font-bold">{formatCurrency(wallet.balance)}</p>
                <div className="text-base">
                  <p>Remaining in wallet</p>
                  <p>USDC deposited on Arbitrum</p>
                </div>
              </div>

              <div className="flex w-full gap-4">
                <DepositDialog />
                <Button className="w-full" variant="outline">
                  Withdraw
                </Button>
              </div>
            </div>
            <Card title="Asset Breakdown">
              <div className="flex justify-between px-4 py-2">
                <p>{formatAmount(wallet.balance)}</p>
                <p className="text-text-secondary">
                  USDC <span className="text-text-muted">on Arbitrum</span>
                </p>
              </div>
            </Card>
            <Card title="My Wallets">
              {wallets.map((entry) => (
                <div key={entry.apiKey} className="flex justify-between px-4 py-2">
                  <p>{entry.name ?? formatAddress(entry.apiKey)}</p>
                  <p className="text-text-secondary">Enabled</p>
                </div>
              ))}
            </Card>
          </div>

          <Card title="My Stats">
            <div className="p-4">
              <p className="mb-3 text-base">Social</p>
              <div className="grid grid-cols-3 gap-4 text-red-500">
                <div className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
                  <p className="text-xs lg:text-base">Reach</p>

                  <p className="text-sm font-semibold text-primary lg:text-2xl">435</p>
                </div>
                <div className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
                  <p className="text-xs lg:text-base">Reposts</p>

                  <p className="text-sm font-semibold text-primary lg:text-2xl">44</p>
                </div>
                <div className="flex-1 rounded-[10px] border border-border-background px-4 py-3">
                  <p className="text-xs lg:text-base">Likes</p>

                  <p className="text-sm font-semibold text-primary lg:text-2xl">123</p>
                </div>
              </div>
            </div>

            <div className="p-4">
              <p className="mb-3 text-base">Referrals</p>
              <div className="grid grid-cols-2 gap-6">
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
              </div>
            </div>
          </Card>
        </div>

        <div className="flex gap-10">
          <Card title="My Subscription" className="flex-1">
            <div className="flex gap-4 px-4 py-6">
              <div className="flex-1 rounded-xl border border-border-secondary p-2 text-base">
                <p className="mb-2 text-text-secondary">Tier</p>
                <span className="text-lg text-primary">Standard</span>
              </div>
              <div className="flex-1 rounded-xl border border-border-secondary p-2 text-base">
                <p className="mb-2 text-text-secondary">Expiry date</p>
                <p>12/01/2025</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4">
              <CheckCircle className="stroke-blue-500" />
              <p className="text-base">Trader Explorer</p>
            </div>

            <div className="flex items-center gap-3 p-4">
              <CheckCircle className="stroke-blue-500" />
              <p className="text-base">Premium Features</p>
            </div>

            <div className="flex items-center gap-3 p-4">
              <CheckCircle className="stroke-blue-500" />
              <p className="text-base">Favorites</p>
            </div>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3 opacity-50">
                <CircleOff className="" />
                <p className="text-base">Trade Terminal</p>
              </div>

              <Link
                href="subscriptions"
                className="flex items-center gap-1 rounded-full bg-primary px-2 font-semibold"
              >
                Free 7 day trial
                <ArrowUpRight />
              </Link>
            </div>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3 opacity-50">
                <CircleOff className="" />
                <p className="text-base">Telegram Terminal</p>
              </div>

              <Link
                href="subscriptions"
                className="flex items-center gap-1 rounded-full bg-primary px-2 font-semibold"
              >
                Upgrade to Pro
                <ArrowUpRight />
              </Link>
            </div>
          </Card>

          <Card title="Global Settings" className="flex-1">
            <div className="flex justify-between p-4">
              <p>Notifications</p>
              <Switch defaultChecked />
            </div>
          </Card>
        </div>

        {hasChanged && (
          <div className="bottom-0 flex justify-end">
            <Button type="submit">Save Changes</Button>
          </div>
        )}
      </div>
    </>
  )
}

export default ProfilePage
