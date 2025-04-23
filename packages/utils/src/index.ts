import type { ClassValue } from "clsx"
import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export function getTimeDifference(
  startTimestamp: number | undefined,
  finishTimestamp?: number
): string {
  if (startTimestamp === undefined) return "--/--"

  const currentTimestamp = Math.floor(Date.now() / 1000)

  const timeDifferenceInSeconds = finishTimestamp
    ? finishTimestamp - startTimestamp
    : currentTimestamp - startTimestamp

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

export function getPerpsTag(vol: number) {
  if (vol > 500_000) {
    return "/trader-tag/Whale.png"
  } else if (vol > 100_000) {
    return "/trader-tag/Shark.png"
  }

  return "/trader-tag/Fish.png"
}

export function getSpotTag(vol: number) {
  if (vol > 100_000) {
    return "/trader-tag/Whale.png"
  } else if (vol > 1_000) {
    return "/trader-tag/Shark.png"
  }

  return "/trader-tag/Fish.png"
}
