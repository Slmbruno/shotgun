import React from "react"
import { LogOut } from "lucide-react"

import { useAuth } from "~/context/AuthContext"
import { Button } from "./ui"
import {
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/Dialog"

const LogoutDialog = () => {
  const { logout } = useAuth()

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>
          <LogOut className="stroke-foreground-tertiary size-4" />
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
          <Button
            variant="destructive"
            onClick={() => {
              logout()
            }}
          >
            Logout
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  )
}

export default LogoutDialog
