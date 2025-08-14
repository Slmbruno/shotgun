import React from "react"
import { PauseCircle } from "lucide-react"

type Props = {
  isPaused: boolean
}

const WebsocketStatusButton = ({ isPaused }: Props) => {
  if (isPaused) {
    return <PauseCircle className="text-primary size-3" />
  }

  return (
    <div className="bg-primary/40 relative flex size-3 items-center gap-1 rounded-full">
      <div className="text-primary bg-positive absolute-center size-2 animate-ping rounded-full" />
    </div>
  )
}

export default WebsocketStatusButton
