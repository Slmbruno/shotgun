import React from "react"
import { ArrowBigDown, ArrowBigUp } from "lucide-react"
import { toast } from "sonner"

import { useAddUpVoteMutation, useDeleteUpVoteMutation } from "../_hooks"

import { useAccountStore } from "@shotgun/zustand"

import { Comment } from "./SocialFeed/types"

type Props = {
  comment: Comment
}

const VoteButtons = ({ comment }: Props) => {
  const { mutateAsync: addUpVote } = useAddUpVoteMutation()
  const { mutateAsync: deleteUpVote } = useDeleteUpVoteMutation()

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const upVote = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()

    if (!activeWallet) {
      toast("Connect wallet to proceed!")
      return
    }

    await addUpVote({ commentId: comment.id })
  }

  const downVote = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()

    if (!activeWallet) {
      toast("Connect wallet to proceed!")
      return
    }

    await deleteUpVote({ commentId: comment.id })
  }

  return (
    <div className="flex items-center gap-1">
      <button onClick={upVote}>
        <ArrowBigUp size={20} className="stroke-text-secondary" />
      </button>

      <p>{comment.up_votes}</p>

      <button onClick={downVote}>
        <ArrowBigDown size={20} className="stroke-text-secondary" />
      </button>
    </div>
  )
}

export default VoteButtons
