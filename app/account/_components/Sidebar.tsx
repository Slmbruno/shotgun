"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ChevronDown, HelpCircle, ReceiptText, Settings, User } from "lucide-react"

const Sidebar = () => {
  const [showDropdown, setShowDropdown] = useState(false)

  return (
    <div className="flex w-56 shrink-0 flex-col gap-4">
      <Link
        href="/account"
        className="flex items-center gap-2 rounded-xl p-3 text-base text-primary hover:bg-white/5"
      >
        <User /> <span>Account</span>
      </Link>

      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <Settings /> <span>Settings</span> <ChevronDown className="ml-auto" />
      </button>

      {showDropdown && (
        <div className="flex">
          <div className="ml-10 mr-2 w-px bg-border" />
          <div>
            <Link
              href="/account/settings/general"
              className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
            >
              <span>General</span>
            </Link>
            <Link
              href="/account/settings/notifications"
              className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
            >
              <span>Notifications</span>
            </Link>
          </div>
        </div>
      )}

      <Link
        href="/billing"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <ReceiptText /> <span>Billing</span>
      </Link>

      <Link
        href="/account"
        className="flex items-center gap-2 rounded-xl p-3 text-base hover:bg-white/5"
      >
        <HelpCircle /> <span>Support</span>
      </Link>
    </div>
  )
}

export default Sidebar
