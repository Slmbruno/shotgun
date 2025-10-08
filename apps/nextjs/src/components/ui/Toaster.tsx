import { XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "~/components/ui"

import { cn } from "@shotgun/utils"

type ToasterWrapperProps = {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

const ToasterWrapper = ({ children, onClick, className }: ToasterWrapperProps) => {
  return (
    <div
      className={cn(
        "bg-popover relative flex max-w-md min-w-3xs cursor-pointer flex-col gap-1.5 rounded border p-3 text-xs font-medium shadow-lg",
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

const ToasterCloseButton = ({ toastId }: { toastId: string | number }) => {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="group absolute top-1 right-1 shrink-0 p-0 hover:bg-transparent"
      onClick={(e) => {
        e.stopPropagation()
        toast.dismiss(toastId)
      }}
      aria-label="Close banner"
    >
      <XIcon
        size={16}
        className="opacity-60 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />
    </Button>
  )
}

export { ToasterWrapper, ToasterCloseButton }
