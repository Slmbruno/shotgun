import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"

import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Button } from "./ui"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/Dialog"

type Props = {
  open: boolean
  onOpenChange: () => void
}

const LogoutDialog = ({ open, onOpenChange }: Props) => {
  const isDesktop = useIsDesktop()

  const { disconnect } = useAccountStore((s) => s.actions)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => !isDesktop && e.preventDefault()}>
        <DialogHeader className="border-none">
          <DialogTitle>Are you sure you want to logout?</DialogTitle>
          <DialogDescription>
            You will lose all custom settings you might have set this far.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="border-none">
          <DialogClose asChild>
            <Button variant="destructive" onClick={() => disconnect()}>
              Logout
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default LogoutDialog
