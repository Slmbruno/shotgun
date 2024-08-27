'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Bell, Settings } from 'lucide-react'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import useGlobalActivityFeedQuery from '../overview/hooks/useGlobalActivityFeedQuery'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../components/ui/Dialog'
import { Button } from '../../components/ui'
import ActivityFeed from '../traders/ActivityFeed'
import { Popover, PopoverContent, PopoverTrigger } from '../../components/ui/Popover'

import { useSettingsStore } from '../../stores'
import { envEnabledProtocols } from '../../constants/markets'

const NotificationsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

  const [protocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols)) // Is it better this way or pass dow through props

  const activityFeedQuery = useGlobalActivityFeedQuery(10, protocol, isOpen)

  if (wallet) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger onClick={(e) => e.stopPropagation()}>
          <button className="grid place-content-center p-[10px]">
            <Bell size={16} />
          </button>
        </PopoverTrigger>

        <PopoverContent align="end" className="!w-96 text-loss-focus">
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
