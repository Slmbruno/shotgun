import React, { useState } from "react"
import { MessageSquare } from "lucide-react"
import { toast } from "sonner"

import { useDateFormatter } from "@shotgun/hooks"

import Identicon from "~/components/Identicon"

import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import VoteButtons from "../VoteButtons"
import CommentForm from "./CommentForm"
import { Comment } from "./types"

type Props = {
  reply: Comment
}

const Reply = ({ reply }: Props) => {
  const [showReplyBox, setShowReplyBox] = useState(false)

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const { formatDate } = useDateFormatter()

  return (
    <div key={reply.id}>
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="bg-primary absolute top-0 right-0 size-4 rounded-full" />
          <Identicon string={reply.wallet_address} size={24} />
        </div>

        <div>
          <p>{formatAddress(reply.wallet_address)}</p>
          <p className="text-foreground-tertiary">{formatDate(Number(reply.timestamp))}</p>
        </div>
      </div>

      <p className="p-3">{reply.comment}</p>

      <div className="flex items-center justify-between">
        <VoteButtons comment={reply} />

        <button
          onClick={() => {
            if (!activeWallet) {
              toast("Connect wallet to proceed!")
              return
            }

            setShowReplyBox(true)
          }}
          className="flex items-center gap-1"
        >
          <MessageSquare size={20} />
          <p>Reply</p>
        </button>
      </div>

      {showReplyBox && <CommentForm comment={reply} onClose={() => setShowReplyBox(false)} />}

      {reply.replies.length > 0 && (
        <div className="flex flex-col p-4">
          {reply.replies.map((entry) => (
            <Reply key={entry.id} reply={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

export default Reply
