"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, HelpCircle, LucideIcon, ReceiptText, Settings, User, Wallet } from "lucide-react"

import { cn } from "@shotgun/utils"

import { env } from "~/env"

const notificationsItems = [
  {
    title: "Price Movements",
    url: "#price-movements",
  },
  {
    title: "Traders Movements",
    url: "#favorite-traders-movements",
  },
  {
    title: "Traders Copying",
    url: "#traders-im-copying",
  },
  {
    title: "System",
    url: "#system",
  },
  {
    title: "Channels",
    url: "#channels",
  },
]

const items: {
  title: string
  url: string
  icon: LucideIcon
  subItems?: { url: string; title: string }[]
}[] = [
  {
    title: "Manage Wallets",
    url: "/settings?tab=wallet-management",
    icon: Wallet,
  },
  {
    title: "Account Settings",
    url: "/settings?tab=account",
    icon: Settings,
  },
  {
    title: "Support",
    url: "/help-center",
    icon: HelpCircle,
  },
]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  items.push(
    ...[
      {
        title: "Profile",
        url: "/profile",
        icon: User,
      },
      {
        title: "Notifications",
        url: "/notifications",
        icon: Bell,
        subItems: notificationsItems,
      },
      {
        title: "Subscriptions",
        url: "/subscriptions",
        icon: ReceiptText,
      },
    ]
  )
}
const Sidebar = () => {
  const pathname = usePathname()

  const handleScroll = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  }

  return (
    <div className="w-sidebar fixed flex shrink-0 flex-col gap-4">
      {items.map((item) => (
        <div key={item.title}>
          <Link
            href={item.url}
            className={cn(
              "text-muted-foreground flex items-center gap-2 rounded-xl p-3 text-base transition-all ease-in-out hover:scale-105",
              item.url === pathname ? "text-primary" : "hover:text-foreground"
            )}
          >
            <item.icon /> <span>{item.title}</span>
          </Link>

          {pathname === item.url && item.subItems && (
            <div className="flex">
              <div className="bg-border my-4 mr-2 ml-10 w-px" />

              <div>
                {item.subItems.map((item) => (
                  <button
                    key={item.url}
                    onClick={() => handleScroll(item.url)}
                    className="text-muted-foreground hover:text-foreground flex items-center gap-2 rounded-xl p-3 text-base"
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default Sidebar
