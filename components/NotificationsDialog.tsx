'use client'

import React, { useState } from 'react'
import { Bell } from 'lucide-react'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from './ui/Dialog'
import { Button } from './ui'
import { useSettingsStore } from '../stores'
import { Popover, PopoverContent, PopoverTrigger } from './ui/Popover'

import { parseAsStringEnum, useQueryState } from 'nuqs'
import { MarketKeys } from '../constants/markets'
import useGlobalActivityFeedQuery from '../app/overview/hooks/useGlobalActivityFeedQuery'
import ActivityFeed from '../app/traders/ActivityFeed'
import ManageNotificationsDialog from './ManageNotificationsDialog'

const NotificationsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

  const [protocol] = useQueryState('protocol', parseAsStringEnum(Object.values(MarketKeys))) // Is it better this way or pass dow through props

  const activityFeedQuery = useGlobalActivityFeedQuery(10, protocol, isOpen)

  if (wallet) {
    return (
      <Popover>
        <PopoverTrigger onClick={(e) => e.stopPropagation()}>
          <button className="grid place-content-center p-[10px]">
            <Bell size={16} />
          </button>
        </PopoverTrigger>

        <PopoverContent align="end" className="!w-96 text-loss-focus">
          <header className="flex items-center gap-3 border-b border-border-background px-4 py-3">
            <Bell size={16} className="stroke-primary" />

            <p>Notifications</p>
          </header>

          <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />

          <div className="p-3">
            <ManageNotificationsDialog />
          </div>
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="grid place-content-center p-[10px]">
          <Bell size={16} />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-2 px-4 py-5 text-center text-loss-focus">
          <p className="font-semibold">Link your account to telegram to unlock this feature.</p>

          <p className="text-text-secondary">
            Get notified when your favorite traders Open or Close a position.
          </p>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="clear" className="w-full">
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
