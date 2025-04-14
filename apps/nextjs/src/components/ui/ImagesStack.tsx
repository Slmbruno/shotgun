"use client"

import React from "react"

import { cn } from "@shotgun/utils"

import Image from "./Image"

const ImageIcon = ({ src, index }: { src: string; index: number }) => (
  <Image
    alt="icon"
    src={src}
    className={cn("border-background-surface3 size-3 shrink-0 rounded-full border", {
      "-ml-[6px]": index > 0,
    })}
  />
)

interface Props {
  images: string[]
  threshold?: number
  className?: string
}

const ImagesStack = ({ className = "", threshold = 5, images }: Props) => {
  if (images.length <= threshold) {
    return (
      <div className={cn("flex items-center", className)}>
        {images.map((img, index) => (
          <ImageIcon key={index} src={img} index={index} />
        ))}
      </div>
    )
  }

  const lastIndexToShow = threshold - 1
  const additionalImagesCount = images.length - threshold
  const firstImagesToShow = images.filter((_, index) => index <= lastIndexToShow)

  return (
    <div className={cn("flex items-center", className)}>
      {firstImagesToShow.map((img, index) => (
        <ImageIcon key={index} src={img} index={index} />
      ))}
      <div className="border-border bg-border -ml-[6px] flex size-[14px] items-center justify-center rounded-full border text-[8px] font-light">
        {additionalImagesCount}
      </div>
    </div>
  )
}

export default ImagesStack
