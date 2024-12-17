"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, HelpCircle, ReceiptText, Settings, User, Wallet } from "lucide-react"

import { cn } from "~/utils"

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

const items = [
  {
    title: "Profile",
    url: "/account",
    icon: User,
  },
  {
    title: "Notifications",
    url: "/account/notifications",
    icon: Bell,
    subItems: notificationsItems,
  },
  {
    title: "Manage Wallets",
    url: "/account/manage-wallets",
    icon: Wallet,
  },
  {
    title: "Settings",
    url: "/account/settings",
    icon: Settings,
  },
  {
    title: "Subscriptions",
    url: "/subscriptions",
    icon: ReceiptText,
  },
  {
    title: "Help center",
    url: "/help-center",
    icon: HelpCircle,
  },
]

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
    <div className="fixed flex w-sidebar shrink-0 flex-col gap-4">
      {items.map((item) => (
        <div key={item.title}>
          <Link
            href={item.url}
            className={cn(
              "flex items-center gap-2 rounded-xl p-3 text-base text-text-secondary transition-all ease-in-out hover:scale-105",
              item.url === pathname ? "text-primary" : "hover:text-white"
            )}
          >
            <item.icon /> <span>{item.title}</span>
          </Link>

          {pathname === item.url && item.subItems && (
            <div className="flex">
              <div className="my-4 ml-10 mr-2 w-px bg-border" />

              <div>
                {item.subItems.map((item) => (
                  <button
                    key={item.url}
                    onClick={() => handleScroll(item.url)}
                    className="flex items-center gap-2 rounded-xl p-3 text-base text-text-secondary hover:text-white"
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
