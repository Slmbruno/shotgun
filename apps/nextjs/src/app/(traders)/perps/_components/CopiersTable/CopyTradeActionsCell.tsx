import React, { useState } from "react"
import { Edit, Pause, Play, X } from "lucide-react"
import { toast } from "sonner"

import CopierSheet from "~/app/(traders)/_components/CopierSheet"
import { Button } from "~/components/ui"

type Props = {
  edit?: boolean
  address: string
}

const CopyTradeActionsCell = ({ edit = true, address }: Props) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isStopped, setIsStopped] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  if (isStopped) {
    return <p className="w-full text-center text-text-muted">Canceled</p>
  }

  return (
    <div className="flex w-full gap-4" onClick={(e) => e.stopPropagation()}>
      <Button
        size="sm"
        variant="outline"
        className="w-full gap-2"
        onClick={() => {
          toast.success(isPaused ? "Copy Trade Running Smoothly" : "Paused Successfully")
          setIsPaused(!isPaused)
        }}
      >
        {isPaused ? <Play size={16} className="stroke-primary" /> : <Pause size={16} />}
      </Button>

      {edit && (
        <>
          <Button
            variant="outline"
            className="w-full gap-2"
            size="sm"
            onClick={() => setIsOpen(true)}
          >
            <Edit size={16} />
          </Button>

          <CopierSheet
            isOpen={isOpen}
            onClose={() => setIsOpen(!isOpen)}
            copierAddress={address}
            defaultTab="Settings"
          />
        </>
      )}

      <Button
        variant="destructive"
        className="w-full gap-2"
        size="sm"
        onClick={() => setIsStopped(true)}
      >
        <X size={16} />
      </Button>
    </div>
  )
}

export default CopyTradeActionsCell
