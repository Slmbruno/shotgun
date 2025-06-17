"use client"

import React, { useState } from "react"
import { Popover } from "@radix-ui/react-popover"
import { Bell } from "lucide-react"

import { useGlobalActivityFeedQuery } from "~/app/(_qa-testing)/overview/_hooks"

import { ActivityFeed } from "~/app/(traders)/perps/_components"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { useAccountStore } from "@shotgun/zustand"

const NotificationsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const activityFeedQuery = useGlobalActivityFeedQuery(10, PerpsProtocolKeys.GMX, isOpen)

  if (activeWallets.length > 0) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger onClick={(e) => e.stopPropagation()} asChild>
          <Button variant="outline" size="icon" className="size-10!">
            <Bell size={16} className="shrink-0" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="end" className="text-destructive-focus w-96!">
          <header className="border-border-background flex items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex gap-3">
              <Bell size={16} className="stroke-primary" />

              <p>Notifications</p>
            </div>

            {/*   <Link href="/notifications" onClick={() => setIsOpen(false)}>
              <Settings size={16} />
            </Link> */}
          </header>

          <ActivityFeed query={activityFeedQuery} />
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild className="grid place-content-center">
        <Bell size={16} className="shrink-0" />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div className="text-destructive-focus flex flex-col gap-2 px-4 py-5 text-center">
          <p className="font-semibold">Link your account to telegram to unlock this feature.</p>

          <p className="text-muted-foreground">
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
