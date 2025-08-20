import React, { useState } from "react"
import Link from "next/link"
import { CircleUserRound, Gift, LogOut, Megaphone, Settings, Star, WalletCards } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

import { FeatureEnabled } from "./FeatureEnabled"
import LoginDialog from "./LoginDialog"
import LogoutDialog from "./LogoutDialog"
import { Button } from "./ui"
import { Dialog, DialogTrigger } from "./ui/Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const AccountMenu = () => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  if (!profile) {
    return <LoginDialog />
  }

  return (
    <Dialog>
      <DropdownMenu modal={false} open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="p-2.5!">
            <CircleUserRound size={16} />
            {/* <Image src={profile.profile_pic} className="size-full shrink-0 rounded-md p-px" /> */}
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56" align="end">
          <div className="space-y-1 px-2.5 py-2 text-sm">
            <p>{profile.email}</p>
            <p className="text-foreground-tertiary">{profile.email}</p>
          </div>

          <FeatureEnabled featureFlag="QA_TESTING">
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <span>Account Settings</span>
                <Settings size={16} className="stroke-foreground-tertiary" />
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
          </FeatureEnabled>

          <DropdownMenuGroup className="flex flex-col gap-2">
            <DropdownMenuItem asChild>
              <Link href="/traders/favorites">
                <span>Favorites</span>
                <Star size={16} className="stroke-foreground-tertiary" />
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href="/wallet-management">
                <span>Manage Wallets</span>
                <WalletCards size={16} className="stroke-foreground-tertiary" />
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
              <Link href="/rewards?tab=affiliates">
                <span>Affiliates</span>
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

export default AccountMenu
