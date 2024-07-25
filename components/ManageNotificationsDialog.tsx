import React from 'react'
import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from './ui/Dialog'
import { Button, Checkbox } from './ui'

const ManageNotificationsDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="clear" className="w-full">
          Manage Notifications
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Notifications</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col py-2 text-loss-focus">
          <div className="flex items-center justify-between px-4 py-3">
            <label>Open and Closed Orders</label>
            <Checkbox className="!size-5" />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <label>Modified Orders</label>
            <Checkbox className="!size-5" />
          </div>
          <div className="flex items-center justify-between px-4 py-3">
            <label>Liquidations</label>
            <Checkbox className="!size-5" />
          </div>
        </div>

        <DialogFooter className="items-center">
          <p className="tex-xs text-text-secondary">
            By unlinking BrandX to your telegram account you’ll stop receiving notifications through
            telegram.
          </p>
          <DialogClose asChild>
            <Button size="small" variant="clear">
              Unlink
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ManageNotificationsDialog
