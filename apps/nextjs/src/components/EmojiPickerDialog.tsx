import React from "react"
import dynamic from "next/dynamic"
import { Theme } from "emoji-picker-react"

import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "./ui/Dialog"

const EmojiPicker = dynamic(
  () => {
    return import("emoji-picker-react")
  },
  { ssr: false }
)

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  onSubmit: (emoji: string) => void
}

const EmojiPickerDialog = ({ open, setOpen, onSubmit }: Props) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose an emoji</DialogTitle>
        </DialogHeader>

        <DialogBody className="h-[400px]">
          <EmojiPicker
            open={true}
            style={{ width: "100%", height: "100%" }}
            onEmojiClick={(emojiData) => {
              onSubmit(emojiData.emoji)
              setOpen(false)
            }}
            theme={Theme.DARK}
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default EmojiPickerDialog
