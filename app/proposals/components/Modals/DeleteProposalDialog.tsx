import React from 'react'
import { toast } from 'sonner'
import { DialogTrigger } from '@radix-ui/react-dialog'
import { useQueryClient, useMutation } from '@tanstack/react-query'

import { apiBaseUrl } from '../../../../hooks/useCurrenciesApi'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogContent,
} from '../../../../components/ui/Dialog'
import { Button } from '../../../../components/ui'

import { queryKeys } from '../../constants/queryKeys'

interface Props {
  proposalId: string
  authToken: string | string[]
}

const DeleteProposalDialog = ({ authToken, proposalId }: Props) => {
  const queryClient = useQueryClient()

  const { mutate: deleteProposalMutation } = useMutation({
    // TODO
    mutationKey: queryKeys.deleteProposal(proposalId),
    mutationFn: () =>
      fetch(`${apiBaseUrl}/v1/proposals/${proposalId}?auth_token=${authToken}`, {
        method: 'DELETE',
      })
        .then((res) => res.json())
        .then((data) => {
          return data
        }),
    onError: () => toast('There was an error deleting this proposal'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.proposalsAdmin })
      toast('Proposal successfully deleted')
      // onClose()
    },
  })

  return (
    <Dialog>
      <DialogTrigger>
        <Button variant="error" className="whitespace-nowrap">
          Delete Proposal
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button variant="clear" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full" onClick={() => deleteProposalMutation()}>
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteProposalDialog
