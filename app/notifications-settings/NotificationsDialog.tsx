"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Bell, Settings } from "lucide-react"

import useGlobalActivityFeedQuery from "../overview/hooks/useGlobalActivityFeedQuery"

import { Button } from "../../components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "../../components/ui/Popover"
import ActivityFeed from "../traders/components/ActivityFeed"

import { ProtocolKeys } from "../../constants/protocols"
import { useSettingsStore } from "../../stores"

const NotificationsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

  const activityFeedQuery = useGlobalActivityFeedQuery(10, ProtocolKeys.GMX, isOpen)

  if (wallet) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          onClick={(e) => e.stopPropagation()}
          className="grid place-content-center p-[10px]"
        >
          <Bell size={16} />
        </PopoverTrigger>

        <PopoverContent align="end" className="!w-96 text-destructive-focus">
          <header className="flex items-center justify-between gap-3 border-b border-border-background px-4 py-3">
            <div className="flex gap-3">
              <Bell size={16} className="stroke-primary" />

              <p>Notifications</p>
            </div>

            <Link href="/notifications-settings" onClick={() => setIsOpen(false)}>
              <Settings size={16} />
            </Link>
          </header>

          <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild className="grid place-content-center p-[10px]">
        <Bell size={16} />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-2 px-4 py-5 text-center text-destructive-focus">
          <p className="font-semibold">Link your account to telegram to unlock this feature.</p>

          <p className="text-text-secondary">
            Get notified when your favorite traders Open or Close a position.
          </p>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button className="w-full">Link</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NotificationsDialog
