import React from 'react'
import { Share2, Twitter } from 'react-feather'
import { Button } from '../../../../components/ui'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../../components/ui/Dialog'
import { copyClipboard } from '../../../../utils'
import { toast } from 'sonner'

interface Props {
  id: string
  open: boolean
  onClose: () => void
}

const ShareProposalDialog = ({ id, open, onClose }: Props) => {
  const handleShareClick = () => {
    copyClipboard(window.location.host + '/proposals/p/' + id)
    toast('Url copied to your clipboard!')
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="!max-w-[1000px]">
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Share Your Proposal</DialogTitle>
        </DialogHeader>

        <p className="mb-4 text-center text-text-secondary">
          Get more votes by sharing this request with your friends. The more votes you get, the
          higher the chance of getting noticed by the team!
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-6 lg:flex-row">
          {/* <TwitterShareButton
          url={window.location.host + '/proposals/p/' + id}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="w-full"
        > */}
          <div className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-secondary text-sm hover:bg-secondary-hover hover:text-text">
            <Twitter className="hover:text-text" size={16} />
            Share on Twitter
          </div>
          {/* </TwitterShareButton> */}
        </div>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button
              variant="secondary"
              className="flex w-full items-center justify-center gap-2 hover:text-text"
              onClick={handleShareClick}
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
