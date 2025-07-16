"use client"

import React from "react"

const SOLANA_TRACKER_PROXY_URL = "https://image.solanatracker.io/proxy?url="

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string
}

const Image = ({ fallback = "/Shotgun.Fun_Logomark_40x40.svg", src, ...restProps }: ImageProps) => {
  const handleError = ({ currentTarget }: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const imgElement = currentTarget as HTMLImageElement
    imgElement.onerror = null // prevents looping

    // Check if it's a Solana Tracker proxy URL
    if (imgElement.src.startsWith(SOLANA_TRACKER_PROXY_URL)) {
      // Extract and decode the original URL
      const encodedUrl = imgElement.src.slice(SOLANA_TRACKER_PROXY_URL.length)

      try {
        const originalUrl = decodeURIComponent(encodedUrl)
        imgElement.src = originalUrl
        return
      } catch {
        console.warn("Failed to decode URL:", encodedUrl)
      }
    }

    // Fall back to the default fallback image
    imgElement.src = fallback
  }

  return (
    <img {...restProps} alt="" src={src && src !== "" ? src : fallback} onError={handleError} />
  )
}

export default Image
