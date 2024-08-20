import React from 'react'
import { toast } from 'sonner'
import { Share2, Twitter } from 'react-feather'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../../components/ui/Dialog'
import { Button } from '../../../../components/ui'

import { copyClipboard } from '../../../../utils'

interface Props {
  id: string
  open: boolean
  onClose: () => void
}

const ShareProposalDialog = ({ id, open, onClose }: Props) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Your Proposal</DialogTitle>
        </DialogHeader>

        <p className="py-4 text-center text-text-secondary">
          Get more votes by sharing this request with your friends. The more votes you get, the
          higher the chance of getting noticed by the team!
        </p>

        <DialogFooter className="flex flex-col items-center justify-center gap-6 text-red-800 lg:flex-row">
          {/* <TwitterShareButton
          url={window.location.host + '/proposals/' + id}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="w-full"
        > */}
          <div className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm hover:bg-secondary-hover hover:text-text">
            <Twitter className="hover:text-text" size={16} />
            Share on Twitter
          </div>
          {/* </TwitterShareButton> */}

          <DialogClose asChild>
            <Button
              variant="secondary"
              className="flex w-full items-center justify-center gap-2 hover:text-text"
              onClick={() => {
                copyClipboard(window.location.host + '/proposals/' + id)
                onClose()
              }}
            >
              <Share2 size={16} />
              Share Link
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ShareProposalDialog
