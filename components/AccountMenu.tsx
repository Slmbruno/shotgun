import React, { useState } from "react"
import Link from "next/link"
import { Crown, HelpCircle, LogOut, Settings, Star, User, UserPlus, Wallet } from "lucide-react"

import { FEATURE_FlAGS } from "~/lib/featureFlags"
import { useAccountStore } from "~/stores"
import ConnectButton from "./ConnectButton"
import LogoutDialog from "./LogoutDialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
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
          <button className="size-8 rounded-full bg-primary p-0.5 lg:size-10">
            <div className="grid size-full place-content-center rounded-full bg-[#1E2034]">
              <User className="size-5 shrink-0 lg:size-7" />
            </div>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-40" align="end">
          {/* <DropdownMenuLabel>My Account</DropdownMenuLabel> 
           <DropdownMenuGroup>
            <DropdownMenuItem
              className="justify-between"
              onClick={(e) => {
                e.stopPropagation()
                copyClipboard(wallet.address)
              }}
            >
              <div className="flex items-center gap-3">
                <Identicon size={28} string={wallet.address} className="rounded-[10px]" />
                <p className="font-semibold">{formatAddress(wallet.address)}</p>
              </div>

              <div className="group p-1">
                <Copy size={16} className="stroke-text-secondary group-hover:stroke-white" />
              </div>
            </DropdownMenuItem>

            <DropdownMenuItem className="pointer-events-none">
              <div className="p-1">
                <Wallet size={16} className="stroke-text-secondary" />
              </div>

              <div>
                <p className="text-text-secondary">Wallet Balance</p>
                <p className="font-semibold">{formatCurrency(wallet.balance)}</p>
              </div>
            </DropdownMenuItem>
          </DropdownMenuGroup> */}

          {/* <DropdownMenuSeparator /> */}
          <DropdownMenuGroup>
            {FEATURE_FlAGS.DEV_ENV === "true" && (
              <DropdownMenuItem asChild>
                <Link href="/profile">
                  <User />
                  <span>Account</span>
                </Link>
              </DropdownMenuItem>
            )}

            {/* <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <User />
                <span>Account</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent>
                  <DropdownMenuItem disabled>
                    <Share />
                    <span>Export</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <Edit />
                      <span>Edit Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled>
                    <PlusCircle />
                    <span>More...</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub> */}

            <DropdownMenuItem asChild>
              <Link href="/favorites">
                <Star />
                <span>Favorites</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href="/manage-wallets">
                <Wallet />
                <span>Manage Wallets</span>
              </Link>
            </DropdownMenuItem>

            {FEATURE_FlAGS.DEV_ENV === "true" && (
              <DropdownMenuItem asChild>
                <Link href="/subscriptions">
                  <Crown />
                  <span>Subscriptions</span>
                </Link>
              </DropdownMenuItem>
            )}

            <DropdownMenuItem asChild>
              <Link href="/referral">
                <UserPlus />
                <span>Referral</span>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link href="/settings">
              <Settings />
              <span>Settings</span>
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/help-center">
              <HelpCircle />
              <span>Support</span>
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => setIsLogoutDialogOpen(true)}>
            <LogOut />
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
