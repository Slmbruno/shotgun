import React, { useState } from "react"
import Link from "next/link"
import {
  ChevronDown,
  Copy,
  Crown,
  Edit,
  HelpCircle,
  LogOut,
  PlusCircle,
  Settings,
  Share,
  Star,
  User,
  UserPlus,
  Wallet,
} from "lucide-react"

import { useCurrencyFormatter } from "~/hooks"

import { useAccountStore } from "~/stores"
import { copyClipboard } from "~/utils"
import { formatAddress } from "~/utils/format"
import ConnectButton from "./ConnectButton"
import LogoutDialog from "./LogoutDialog"
import SettingsDialog from "./SettingsDialog"
import { Image } from "./ui"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const AccountMenu = () => {
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false)

  const { formatCurrency } = useCurrencyFormatter()

  const wallet = useAccountStore((s) => s.wallet)

  if (!wallet) return <ConnectButton />

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-3 rounded-full bg-[#1E2034] p-1">
            <User className="size-5 lg:size-7" />

            <div className="p-1">
              <ChevronDown size={16} className="stroke-text-muted" />
            </div>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-56" align="end">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>

          <DropdownMenuGroup>
            <DropdownMenuItem
              className="justify-between"
              onClick={(e) => {
                e.stopPropagation()
                copyClipboard(wallet.address)
              }}
            >
              <div className="flex items-center gap-3">
                <Image alt="" className="size-7 rounded-[10px] bg-purple-300" />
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
          </DropdownMenuGroup>

          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuSub>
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
                  <DropdownMenuItem disabled>
                    <Edit />
                    <span>Edit Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled>
                    <PlusCircle />
                    <span>More...</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>

            <DropdownMenuItem asChild>
              <Link href="/traders?favorites=true">
                <Star />
                <span>Favorites</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem disabled>
              <Crown />
              <span>Subscription</span>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/referral">
                <UserPlus />
                <span>Referral</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => setIsSettingsDialogOpen(true)}>
              <Settings />
              <span>Settings</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem disabled>
            <HelpCircle />
            <span>Support</span>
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
      <SettingsDialog
        open={isSettingsDialogOpen}
        onOpenChange={() => setIsSettingsDialogOpen(!isSettingsDialogOpen)}
      />
    </>
  )
}

export default AccountMenu
