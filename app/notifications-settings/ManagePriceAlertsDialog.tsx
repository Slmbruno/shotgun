'use client'

import React, { useState } from 'react'
import { ChevronRight } from 'react-feather'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../components/ui/Dialog'
import { Button, Image, Input } from '../../components/ui'

const ManagePriceAlertsDialog = () => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1 text-primary-light">
          Manage <ChevronRight size={16} />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Token</DialogTitle>
        </DialogHeader>

        <div className="border-b border-border-secondary px-4 py-3">
          <Input placeholder="Search for a Token" />
        </div>

        <div>
          <p className="p-4">Watchlist</p>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 px-4 py-2">
              <Image alt="" src="" className="size-7 rounded-full border" /> <p>OP</p>{' '}
              <span>Optimism</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2">
              <Image alt="" src="" className="size-7 rounded-full border" /> <p>OP</p>{' '}
              <span>Optimism</span>
            </div>
          </div>

          <p className="p-4">All Coins</p>
          <div className="flex flex-col">
            <div className="flex items-center gap-2 px-4 py-2">
              <Image alt="" src="" className="size-7 rounded-full border" /> <p>OP</p>{' '}
              <span>Optimism</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2">
              <Image alt="" src="" className="size-7 rounded-full border" /> <p>OP</p>{' '}
              <span>Optimism</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button className="w-full">Add new price</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ManagePriceAlertsDialog
