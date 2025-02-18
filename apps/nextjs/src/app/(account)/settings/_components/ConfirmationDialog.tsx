import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { Trash } from "lucide-react"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { useAccountStore } from "@shotgun/zustand"

type Props = {
  apiKey: string
}

const ConfirmationDialog = ({ apiKey }: Props) => {
  // const [isChecked, setIschecked] = useState(false)

  const { deleteWallet } = useAccountStore((s) => s.actions)

  return (
    <Dialog>
      <DialogTrigger className="grid place-content-center p-1 hover:text-red-500">
        <Trash />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-none">
          <DialogTitle>Are you sure you want to continue?</DialogTitle>
        </DialogHeader>

        {/* <div className="flex items-center gap-3 p-4">
          <Checkbox
            checked={isChecked}
            className="p-2 hover:!bg-inherit"
            onCheckedChange={() => setIschecked(!isChecked)}
          />
          <Label>{`Don't remind me again today.`}</Label>
        </div> */}

        <DialogFooter className="border-none">
          <DialogClose asChild>
            <Button className="w-full" variant="outline">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" variant="destructive" onClick={() => deleteWallet(apiKey)}>
              Delete
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmationDialog
