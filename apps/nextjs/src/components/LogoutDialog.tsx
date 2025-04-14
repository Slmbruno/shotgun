import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { LogOut } from "lucide-react"

import { useAuth } from "~/context/AuthContext"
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
  const { logout } = useAuth()

  const isDesktop = useIsDesktop()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => !isDesktop && e.preventDefault()}>
        <DialogHeader className="border-none">
          <DialogTitle className="flex items-center gap-4">
            <LogOut className="stroke-muted-foreground size-4" />
            Logout
          </DialogTitle>
          <DialogDescription>
            You will lose all custom settings you might have set this far.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="border-none">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive" onClick={logout}>
              Logout
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default LogoutDialog
