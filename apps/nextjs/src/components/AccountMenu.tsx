import React, { useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
  ChartLine,
  CircleUserRound,
  Copy,
  Gift,
  LogOut,
  Megaphone,
  Settings,
  Star,
  WalletCards,
} from "lucide-react"
import SolanaIcon from "public/external/SolanaIcon"
import { toast } from "sonner"

import {
  useCashbackBreakdownQuery,
  useClaimableQuery,
  useClaimRewardsMutation,
} from "@shotgun/hooks"
import { useAffiliateQuery } from "@shotgun/hooks/affiliates"
import useCashbackData from "~/app/rewards/_hooks/useCashbackData"

import { MIN_LAMPORTS } from "~/app/rewards/_components/affiliates/ClaimRewardsCard"
import { txSubmittedToaster } from "~/app/swap/_components/SwapToaster"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/DropdownMenu"

import { cn } from "@shotgun/utils"
import { formatAmount, lamportsToSol } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { FeatureEnabled } from "./FeatureEnabled"
import LoginDialog from "./LoginDialog"
import LogoutDialog from "./LogoutDialog"
import { Panel } from "./PnLTracker"
import { Button } from "./ui"
import { Badge } from "./ui/Badge"
import { Dialog, DialogTrigger } from "./ui/Dialog"
import { Drawer, DrawerContent, DrawerTrigger } from "./ui/Drawer"
import { Sheet, SheetContent, SheetTrigger } from "./ui/Sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip"

export const SideMenuLink = ({
  href,
  children,
  pathSegment,
  querySegment,
  className,
  onClick,
}: {
  href: string
  children: React.ReactNode
  pathSegment: string
  querySegment?: string
  className?: string
  onClick: () => void
}) => {
  const pathname = usePathname()
  const queryParams = useSearchParams()

  const [, first, second] = pathname.split("/")
  const startPath = second ? `${first}/${second}` : first

  const isCurrentPath =
    startPath === pathSegment && (!querySegment || queryParams.toString().includes(querySegment))
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(className, {
        "text-primary!": isCurrentPath,
      })}
    >
      {children}
    </Link>
  )
}

const AccountMenu = () => {
  const isDesktop = useIsDesktop()
  const [isOpen, setIsOpen] = useState(false)
  const [isPnLOpen, setIsPnLOpen] = useState(false)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false)
  const [claimLoading, setClaimLoading] = useState(false)

  const profile = useAccountStore((s) => s.profile)
  const authToken = useAccountStore((s) => s.authToken)
  const cashbackQuery = useCashbackBreakdownQuery(apiBaseUrl)

  const { totalCashbackRate, tierVolumeProgressPercentage, solTraded, solNeededForNextTier } =
    useCashbackData()

  const claimMutation = useClaimRewardsMutation()
  const claimableQuery = useClaimableQuery(apiBaseUrl, "cashback")
  const affiliateQuery = useAffiliateQuery(apiBaseUrl, authToken)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const claimableAmount = useMemo(() => {
    return lamportsToSol(claimableQuery.data?.amount ?? 0)
  }, [claimableQuery.data?.amount])

  const handleClaim = async () => {
    if (!primaryWallet) {
      toast.error("Please select a wallet")
      return
    }

    setClaimLoading(true)

    try {
      const res = await claimMutation.mutateAsync({
        baseUrl: apiBaseUrl,
        type: "cashback",
        wallet_address: primaryWallet,
      })

      txSubmittedToaster(res.tx_hash)

      toast.success(`Claim initiated for wallet: ${primaryWallet}`)
    } finally {
      setClaimLoading(false)
    }
  }

  if (!profile) {
    return <LoginDialog />
  }

  if (isDesktop) {
    return (
      <Dialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen}>
        <DropdownMenu modal={false} open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="p-2.5!">
              <CircleUserRound size={16} />
              {/* <Image src={profile.profile_pic} className="size-full shrink-0 rounded-md p-px" /> */}
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-72" align="end">
            <div className="flex flex-col gap-3 p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate">{profile.email}</p>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge size="sm" className="font-bold">
                      {cashbackQuery.isLoading ? "..." : `${totalCashbackRate}%`}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="flex flex-col gap-1 text-xs">
                      <span>
                        Current Tier:{" "}
                        <b className="text-primary">
                          {cashbackQuery.data?.cashback_rate.tier ?? 0}%
                        </b>
                      </span>
                      <span>
                        Quick Deposit:{" "}
                        <b className="text-primary">
                          {cashbackQuery.data?.cashback_rate.early_deposit ?? 0}%
                        </b>
                      </span>
                      <span>
                        Exclusive Invite:{" "}
                        <b className="text-primary">
                          {cashbackQuery.data?.cashback_rate.affiliate ?? 0}%
                        </b>
                      </span>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex flex-col gap-2">
                <div className="bg-input relative h-1 w-full rounded-full">
                  <span
                    className="bg-primary absolute top-0 left-0 h-1 rounded-full"
                    style={{
                      width: cashbackQuery.isLoading ? "0%" : tierVolumeProgressPercentage,
                    }}
                  />
                </div>

                <div className="text-foreground-tertiary flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <div className="bg-primary size-3 rounded-full" />
                    <p className="text-foreground">
                      {cashbackQuery.isLoading ? "..." : formatAmount(solTraded)}
                    </p>
                    <p className="text-foreground-secondary">SOL Traded</p>
                  </div>

                  <p className="text-foreground-tertiary">
                    {formatAmount(solNeededForNextTier)} SOL
                  </p>
                </div>
              </div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-block w-full">
                    <Button
                      disabled={
                        !primaryWallet ||
                        claimableQuery.isLoading ||
                        claimLoading ||
                        (claimableQuery.data?.amount ?? 0) < MIN_LAMPORTS
                      }
                      size="sm"
                      className="text-primary! w-full"
                      variant="execution"
                      onClick={handleClaim}
                    >
                      {claimableQuery.isLoading ? (
                        "..."
                      ) : (
                        <div className="flex items-center gap-2">
                          Claim
                          <div className="flex items-center gap-1">
                            <SolanaIcon className="fill-primary size-4" />
                            <span className="font-semibold">{formatAmount(claimableAmount)}</span>
                          </div>
                        </div>
                      )}
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {(claimableQuery.data?.amount ?? 0) < MIN_LAMPORTS
                    ? `Claimable above ${formatAmount(lamportsToSol(MIN_LAMPORTS))} SOL`
                    : "Claim SOL"}
                </TooltipContent>
              </Tooltip>
            </div>

            <DropdownMenuSeparator />

            <DropdownMenuGroup className="flex flex-col gap-2">
              <FeatureEnabled featureFlag="QA_TESTING">
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <span>Account Settings</span>
                    <Settings size={16} className="stroke-foreground-tertiary" />
                  </Link>
                </DropdownMenuItem>
              </FeatureEnabled>

              <DropdownMenuItem asChild>
                <Link href="/wallet-management">
                  <span>Wallet Management</span>
                  <WalletCards size={16} className="stroke-foreground-tertiary" />
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href="/traders/favorites">
                  <span>Favorites</span>
                  <Star size={16} className="stroke-foreground-tertiary" />
                </Link>
              </DropdownMenuItem>

              <FeatureEnabled featureFlag="DEV_ENV">
                <DropdownMenuItem asChild>
                  <Link href="/subscriptions">
                    <span>Subscriptions</span>
                  </Link>
                </DropdownMenuItem>
              </FeatureEnabled>

              <DropdownMenuItem asChild>
                <Link href="/rewards?tab=cashback">
                  <span>Rewards</span>
                  <Gift size={16} className="stroke-foreground-tertiary" />
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link href="/rewards?tab=referrals">
                  <span>Referral</span>
                  <Megaphone size={16} className="stroke-foreground-tertiary" />
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <span>Log out</span>
                <LogOut size={16} className="stroke-foreground-tertiary" />
              </DropdownMenuItem>
            </DialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>

        <LogoutDialog />
      </Dialog>
    )
  }

  return (
    <Dialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen}>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="p-2.5!">
            <CircleUserRound size={16} />
            {/* <Image src={profile.profile_pic} className="size-full shrink-0 rounded-md p-px" /> */}
          </Button>
        </SheetTrigger>

        <SheetContent
          side="right"
          className="flex h-full w-[216px]! flex-col gap-0"
          showCloseButton={false}
        >
          <div className="custom-scrollbar mb-2 flex flex-col gap-3 px-3 pt-3 pb-2">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate">{profile.email}</p>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge size="sm" className="font-bold">
                    {cashbackQuery.isLoading ? "..." : `${totalCashbackRate}%`}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <div className="flex flex-col gap-1 text-xs">
                    <span>
                      Current Tier:{" "}
                      <b className="text-primary">{cashbackQuery.data?.cashback_rate.tier ?? 0}%</b>
                    </span>
                    <span>
                      Quick Deposit:{" "}
                      <b className="text-primary">
                        {cashbackQuery.data?.cashback_rate.early_deposit ?? 0}%
                      </b>
                    </span>
                    <span>
                      Exclusive Invite:{" "}
                      <b className="text-primary">
                        {cashbackQuery.data?.cashback_rate.affiliate ?? 0}%
                      </b>
                    </span>
                  </div>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="flex flex-col gap-2">
              <div className="bg-input relative h-1 w-full rounded-full">
                <span
                  className="bg-primary absolute top-0 left-0 h-1 rounded-full"
                  style={{
                    width: cashbackQuery.isLoading ? "0%" : tierVolumeProgressPercentage,
                  }}
                />
              </div>

              <div className="text-foreground-tertiary flex items-center justify-between text-xs">
                <div className="flex items-center gap-1">
                  <div className="bg-primary size-3 rounded-full" />
                  <p className="text-foreground">
                    {cashbackQuery.isLoading ? "..." : formatAmount(solTraded)}
                  </p>
                  <p className="text-foreground-secondary">SOL Traded</p>
                </div>

                <p className="text-foreground-tertiary">{formatAmount(solNeededForNextTier)} SOL</p>
              </div>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <span className="inline-block w-full">
                  <Button
                    disabled={
                      !primaryWallet ||
                      claimableQuery.isLoading ||
                      claimLoading ||
                      (claimableQuery.data?.amount ?? 0) < MIN_LAMPORTS
                    }
                    size="sm"
                    className="text-primary! w-full"
                    variant="execution"
                    onClick={handleClaim}
                  >
                    {claimableQuery.isLoading ? (
                      "..."
                    ) : (
                      <div className="flex items-center gap-2">
                        Claim
                        <div className="flex items-center gap-1">
                          <SolanaIcon className="fill-primary size-4" />
                          <span className="font-semibold">{formatAmount(claimableAmount)}</span>
                        </div>
                      </div>
                    )}
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                {(claimableQuery.data?.amount ?? 0) < MIN_LAMPORTS
                  ? `Claimable above ${formatAmount(lamportsToSol(MIN_LAMPORTS))} SOL`
                  : "Claim SOL"}
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="custom-scrollbar flex flex-1 flex-col gap-2 overflow-auto border-t pt-3">
            <FeatureEnabled featureFlag="QA_TESTING">
              <SideMenuLink
                href="/settings"
                pathSegment="settings"
                className="flex items-center justify-between gap-2 px-4 py-2"
                onClick={() => setIsOpen(false)}
              >
                <span>Account Settings</span>
                <Settings size={16} className="stroke-foreground-tertiary" />
              </SideMenuLink>
            </FeatureEnabled>

            <SideMenuLink
              href="/wallet-management"
              pathSegment="wallet-management"
              className="flex items-center justify-between gap-2 px-4 py-2"
              onClick={() => setIsOpen(false)}
            >
              <span>Wallet Management</span>
              <WalletCards size={16} className="stroke-foreground-tertiary" />
            </SideMenuLink>

            <SideMenuLink
              href="/traders/favorites"
              pathSegment="traders/favorites"
              className="flex items-center justify-between gap-2 px-4 py-2"
              onClick={() => setIsOpen(false)}
            >
              <span>Favorites</span>
              <Star size={16} className="stroke-foreground-tertiary" />
            </SideMenuLink>

            <Drawer open={isPnLOpen} onOpenChange={setIsPnLOpen}>
              <DrawerTrigger asChild>
                <div className="flex items-center justify-between gap-2 px-4 py-2">
                  <span>PnL Tracker</span>
                  <ChartLine size={16} className="stroke-foreground-tertiary" />
                </div>
              </DrawerTrigger>
              <DrawerContent>
                <Panel onClose={() => setIsPnLOpen(false)} />
              </DrawerContent>
            </Drawer>

            <FeatureEnabled featureFlag="DEV_ENV">
              <SideMenuLink
                href="/subscriptions"
                pathSegment="subscriptions"
                className="flex items-center justify-between gap-2 px-4 py-2"
                onClick={() => setIsOpen(false)}
              >
                <span>Subscriptions</span>
              </SideMenuLink>
            </FeatureEnabled>

            <SideMenuLink
              href="/rewards?tab=cashback"
              pathSegment="rewards"
              querySegment="tab=cashback"
              className="flex items-center justify-between gap-2 px-4 py-2"
              onClick={() => setIsOpen(false)}
            >
              <span>Rewards</span>
              <Gift size={16} className="stroke-foreground-tertiary" />
            </SideMenuLink>

            <SideMenuLink
              href="/rewards?tab=referrals"
              pathSegment="rewards"
              querySegment="tab=referrals"
              className="flex items-center justify-between gap-2 px-4 py-2"
              onClick={() => setIsOpen(false)}
            >
              <span>Referral</span>
              <Megaphone size={16} className="stroke-foreground-tertiary" />
            </SideMenuLink>

            <div
              className="flex cursor-pointer items-center justify-between gap-2 px-4 py-2"
              onClick={() => {
                const code = affiliateQuery.data?.affiliate_code || ""

                if (code) {
                  navigator.clipboard
                    .writeText(code)
                    .then(() => toast.success("Referral code copied!"))
                    .catch(() => toast.error("Failed to copy referral code"))
                }
              }}
            >
              <span>Share Referral Code</span>
              <Copy size={16} className="stroke-foreground-tertiary" />
            </div>
          </div>

          <DialogTrigger
            onClick={() => {
              setIsOpen(false)
              setIsLogoutOpen(true)
            }}
            className="mt-auto flex cursor-pointer items-center justify-between border-t px-4 pt-3 pb-4"
          >
            <span className="text-foreground-secondary">Log out</span>
            <LogOut size={16} className="stroke-foreground-tertiary" />
          </DialogTrigger>
        </SheetContent>
      </Sheet>

      <LogoutDialog />
    </Dialog>
  )
}

export default AccountMenu
