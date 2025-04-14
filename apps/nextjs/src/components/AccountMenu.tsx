import React, { useState } from "react"
import Link from "next/link"
import { CircleUserRound } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import ConnectButton from "./ConnectButton"
import { FeatureEnabled } from "./FeatureEnabled"
import LogoutDialog from "./LogoutDialog"
import { Button } from "./ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const AccountMenu = () => {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)

  const isDesktop = useIsDesktop()

  const profile = useAccountStore((s) => s.profile)

  if (!profile) {
    return <ConnectButton />
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="p-2.5!">
          <CircleUserRound size={16} />
          {/* <Image src={profile.profile_pic} className="size-full shrink-0 rounded-md p-px" /> */}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuGroup>
          {isDesktop && (
            <DropdownMenuItem asChild>
              <Link href="/favorites">
                <span>Favorites</span>
              </Link>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem asChild>
            <Link href="/settings?tab=wallet-management">
              <span>Manage Wallets</span>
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
            <Link href="/referrals">
              <span>Referrals</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuItem onClick={() => setIsLogoutDialogOpen(true)}>
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>

      <LogoutDialog
        open={isLogoutDialogOpen}
        onOpenChange={() => setIsLogoutDialogOpen(!isLogoutDialogOpen)}
      />
    </DropdownMenu>
  )
}

export default AccountMenu
