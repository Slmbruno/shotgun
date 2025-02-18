import React, { useState } from "react"
import Link from "next/link"
import { UserCircle } from "lucide-react"

import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import ConnectButton from "./ConnectButton"
import LogoutDialog from "./LogoutDialog"
import { Button } from "./ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const AccountMenu = () => {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)

  const wallet = useAccountStore((s) => s.wallet)

  if (!wallet) return <ConnectButton />

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="!size-10">
            <UserCircle size={16} className="shrink-0" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56" align="end">
          <DropdownMenuLabel>
            <p className="mb-2">My Account</p>
            <p className="font-normal text-muted-foreground">shotgun@fun.com</p>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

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

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link href="/settings">
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/help-center">
              <span>Support</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => setIsLogoutDialogOpen(true)}>
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <LogoutDialog
        open={isLogoutDialogOpen}
        onOpenChange={() => setIsLogoutDialogOpen(!isLogoutDialogOpen)}
      />
    </>
  )
}

export default AccountMenu
