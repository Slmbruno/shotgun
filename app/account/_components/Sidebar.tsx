"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Bell, HelpCircle, ReceiptText, Settings, User } from "lucide-react"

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
    <div className="flex w-60 shrink-0 flex-col gap-4">
      <Link
        href="/account"
        className="flex items-center gap-2 rounded-xl p-3 text-base text-primary hover:bg-white/5"
      >
        <User /> <span>Profile</span>
      </Link>

      <Link
        href="/account/settings"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <Settings /> <span>Settings</span>
      </Link>

      <Link
        href="/account/notifications"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <Bell /> <span>Notifications</span>
      </Link>

      {pathname === "/account/notifications" && (
        <div className="flex">
          <div className="ml-10 mr-2 w-px bg-border" />
          <div>
            <button
              onClick={() => handleScroll("favorite-traders-movements")}
              className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
            >
              <span>Traders Movements</span>
            </button>
            <button
              onClick={() => handleScroll("channels")}
              className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
            >
              <span>Channels</span>
            </button>

            <button
              onClick={() => handleScroll("system")}
              className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
            >
              <span>System</span>
            </button>
          </div>
        </div>
      )}
      <Link
        href="/account/billing"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <ReceiptText /> <span>Billing</span>
      </Link>

      <Link
        href="/help-center"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <HelpCircle /> <span>Help Center</span>
      </Link>
    </div>
  )
}

export default Sidebar
