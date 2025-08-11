import React from "react"
import { Share2, Twitter } from "lucide-react"

import { Button } from "../../../../../components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../../components/ui/Dialog"

import { copyClipboard } from "~/utils"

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

        <p className="text-foreground-tertiary py-4 text-center">
          Get more votes by sharing this request with your friends. The more votes you get, the
          higher the chance of getting noticed by the team!
        </p>

        <DialogFooter className="flex flex-col items-center justify-center gap-6 text-red-800 lg:flex-row">
          {/* <TwitterShareButton
          url={window.location.host + '/proposals/' + id}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
          className="w-full"
        > */}
          <div className="bg-secondary hover:text-foreground flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm">
            <Twitter className="hover:text-foreground" size={16} />
            Share on Twitter
          </div>
          {/* </TwitterShareButton> */}

          <DialogClose asChild>
            <Button
              className="hover:text-foreground flex w-full items-center justify-center gap-2"
              onClick={() => {
                copyClipboard(window.location.host + "/proposals/" + id)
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
