import { useState } from "react"
import { Pen } from "lucide-react" // Ensure you have Lucide installed or replace with your icon

import { cn } from "@shotgun/utils"

type Props = {
  text: string
  onUpdate: (name: string) => void
  className?: string
}

const InlineEditableText = ({ text, onUpdate, className }: Props) => {
  const [name, setName] = useState(text)
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = () => {
    setIsEditing(false)

    if (name.trim() !== "") {
      onUpdate(name)
    } else {
      setName(text)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSave()
    }

    if (e.key === "Escape") {
      setIsEditing(false)
      setName(text)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {isEditing ? (
        <input
          autoFocus
          value={name}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          onChange={(e) => setName(e.target.value)}
          className="rounded bg-transparent focus:outline-none"
        />
      ) : (
        <p className={cn("leading-none", className)}>{text}</p>
      )}

      <button onClick={() => setIsEditing(true)}>
        <Pen size={12} className="stroke-muted-foreground hover:stroke-white" />
      </button>
    </div>
  )
}

export default InlineEditableText
