import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { LogOut } from "lucide-react"

import { useAuth } from "~/context/AuthContext"
import { Button } from "./ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>
            <LogOut className="stroke-muted-foreground size-4" />
            Logout
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          <p>You will lose all custom settings you might have set this far.</p>
        </DialogBody>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="destructive" onClick={() => logout()}>
              Logout
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default LogoutDialog
