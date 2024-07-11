'use client'

import React from 'react'

import Image from './Image'

import { cn } from '../../utils'

const MAX_THRESHOLD = 10

const ImageIcon = ({ src, index }: { src: string; index: number }) => (
  <Image
    alt="icon"
    src={src}
    className={cn('size-3.5 shrink-0 rounded-full border border-background-surface3', {
      '-ml-[6px]': index > 0,
    })}
  />
)

interface Props {
  className?: string
  images: string[]
}

const ImagesStack = ({ className = '', images }: Props) => {
  if (images.length <= MAX_THRESHOLD) {
    return (
      <div className={cn('flex items-center', className)}>
        {images.map((img, index) => (
          <ImageIcon key={index} src={img} index={index} />
        ))}
      </div>
    )
  }

  const lastIndexToShow = MAX_THRESHOLD - 1
  const firstImagesToShow = images.filter((_, index) => index <= lastIndexToShow)
  const additionalImagesCount = images.length - MAX_THRESHOLD

  return (
    <div className={cn('flex items-center', className)}>
      {firstImagesToShow.map((img, index) => (
        <ImageIcon key={index} src={img} index={index} />
      ))}
      <div className="-ml-[6px] flex size-[14px] items-center justify-center rounded-full border border-border bg-border text-[8px] font-light">
        {additionalImagesCount}
      </div>
    </div>
  )
}

export default ImagesStack
