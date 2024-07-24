'use client'

import React from 'react'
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

const NotificationsDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="grid place-content-center p-[10px]">
          <Bell size={16} />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div></div>

        <div className="flex flex-col gap-2 px-4 py-5 text-center">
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
