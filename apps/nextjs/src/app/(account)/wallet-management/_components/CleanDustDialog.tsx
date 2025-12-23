"use client"

import { useState } from "react"
import Image from "next/image"
import { Paintbrush, X } from "lucide-react"

import { cn } from "@shotgun/utils"

import Button from "@/components/ui/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog"

type CleanDustDialogProps = {
  solBalance?: number
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Clean Dust Dialog - Confirmation modal shown after successfully converting small balances to SOL
 */
const CleanDustDialog = ({
  solBalance = 0,
  trigger,
  open,
  onOpenChange,
}: CleanDustDialogProps) => {
  const [internalOpen, setInternalOpen] = useState(false)

  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen
  const setIsOpen = isControlled ? onOpenChange : setInternalOpen

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      <DialogContent
        closeButton={false}
        className="w-[450px] gap-0 overflow-hidden p-0"
      >
        {/* Header */}
        <DialogHeader className="relative border-b p-3">
          <DialogTitle className="text-sm font-medium">Clean Dust</DialogTitle>
          <DialogClose className="absolute top-1 right-1 rounded-sm p-2 opacity-70 transition-opacity hover:opacity-100">
            <X className="stroke-foreground-tertiary size-4" />
            <span className="sr-only">Close</span>
          </DialogClose>
        </DialogHeader>

        {/* Content */}
        <div className="flex flex-col items-center">
          {/* Success Illustration */}
          <div className="flex flex-col items-center gap-5 px-4 pt-9 pb-4">
            <div className="flex flex-col items-center gap-5">
              {/* Icon Circle */}
              <div className="relative flex size-[104px] items-center justify-center">
                {/* Background circle with border */}
                <div className="bg-accent absolute inset-0 rounded-full border border-border" />
                {/* Paintbrush Icon */}
                <Paintbrush className="stroke-primary relative z-10 size-[52px]" strokeWidth={1.5} />
              </div>

              {/* Success Message */}
              <p className="text-center text-sm text-white">
                Your small balances were
                <br />
                converted successfully!
              </p>
            </div>

            {/* Balance Card */}
            <div
              className={cn(
                "flex w-full flex-col items-center justify-center gap-1 rounded-xl p-4",
                "bg-border-secondary/50"
              )}
            >
              <p className="text-foreground-secondary text-xs opacity-60">
                Your SOL Wallet Balance
              </p>
              <div className="flex items-center gap-1">
                <Image
                  src="/Solana.svg"
                  alt="SOL"
                  width={16}
                  height={16}
                />
                <p className="text-base font-medium">{solBalance.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="w-full border-t p-4">
            <DialogClose asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 w-full text-xs font-bold"
              >
                Close
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CleanDustDialog


