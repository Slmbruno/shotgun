import React, { useState } from "react"
import Link from "next/link"
import { User2 } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import ConnectButton from "./ConnectButton"
import LogoutDialog from "./LogoutDialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const AccountMenu = () => {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)

  const wallet = useAccountStore((s) => s.wallet)

  if (!wallet) return <ConnectButton />

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="p-1">
        <User2 size={16} className="shrink-0" />
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <span>Account Settings</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/favorites">
              <span>Favorites</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link href="/settings?tab=wallet-management">
              <span>Manage Wallets</span>
            </Link>
          </DropdownMenuItem>

          {env.NEXT_PUBLIC_DEV_ENV === "true" && (
            <DropdownMenuItem asChild>
              <Link href="/subscriptions">
                <span>Subscriptions</span>
              </Link>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem asChild>
            <Link href="/referral">
              <span>Referral</span>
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
