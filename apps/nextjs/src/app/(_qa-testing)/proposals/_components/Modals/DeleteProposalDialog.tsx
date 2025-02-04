import React from "react"
import { DialogDescription, DialogTrigger } from "@radix-ui/react-dialog"

import useDeleteProposalMutation from "../../_hooks/useDeleteProposalMutation"

import { Button } from "../../../../../components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../../components/ui/Dialog"

interface Props {
  proposalId: string
  authToken: string
}

const DeleteProposalDialog = ({ authToken, proposalId }: Props) => {
  const { mutate: deleteProposalMutation } = useDeleteProposalMutation()

  return (
    <Dialog>
      <DialogTrigger>
        <Button variant="destructive" className="whitespace-nowrap">
          Delete Proposal
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Proposal</DialogTitle>
        </DialogHeader>

        <DialogDescription className="p-4">
          Are you sure you want to delete this proposal?
        </DialogDescription>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button
              className="w-full"
              onClick={() => deleteProposalMutation({ authToken, proposalId })}
            >
              Delete
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteProposalDialog
