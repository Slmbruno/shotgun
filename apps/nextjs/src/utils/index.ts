import type { ClassValue } from "clsx"
import { clsx } from "clsx"
import { toast } from "sonner"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const copyClipboard = (text: string) => {
  if (navigator?.clipboard) {
    navigator.clipboard.writeText(text)
  } else {
    // Fallback for browsers that don't support the Clipboard API
    const textarea = document.createElement("textarea")
    textarea.value = text

    document.body.appendChild(textarea)
    textarea.select()

    try {
      document.execCommand("copy")
    } catch (err) {
      console.error("Fallback copy failed", err)
    }

    document.body.removeChild(textarea)
  }

  toast.success("Copied to your clipboard!")
}

export function getTimeDifference(timestamp: number): string {
  const currentTimestamp = Math.floor(Date.now() / 1000)
  const timeDifferenceInSeconds = currentTimestamp - timestamp

  const minutes = Math.floor(timeDifferenceInSeconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const years = Math.floor(days / 365.25)

  if (timeDifferenceInSeconds < 60) {
    return `${Math.floor(timeDifferenceInSeconds)}s`
  } else if (minutes < 60) {
    return `${minutes}m`
  } else if (hours < 24) {
    return `${hours}h`
  } else if (days < 31) {
    return `${days}d`
  } else if (weeks < 52) {
    return `${weeks}w`
  } else {
    return `${years}y`
  }
}

export function getEllapsedTime(timestamp: number): string {
  const currentTimestamp = Math.floor(Date.now() / 1000)
  const timeDifferenceInSeconds = currentTimestamp - timestamp

  const minutes = Math.floor(timeDifferenceInSeconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const years = Math.floor(days / 365.25)

  if (timeDifferenceInSeconds < 10) {
    return `just now`
  } else if (timeDifferenceInSeconds < 60) {
    return `${Math.floor(timeDifferenceInSeconds)}s ago`
  } else if (minutes < 60) {
    return `${minutes}m ago`
  } else if (hours < 24) {
    return `${hours}h ago`
  } else if (days < 31) {
    return `${days}d ago`
  } else if (weeks < 52) {
    return `${weeks}w ago`
  } else {
    return `${years}y ago`
  }
}
