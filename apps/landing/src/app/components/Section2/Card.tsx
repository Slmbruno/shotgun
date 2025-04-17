import React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { Button } from "../ui/Button"

interface CardProps {
  title: string
  description: string
  imageSrc: string
  imageWidth: number
  imageHeight: number
  imageClassName?: string
}

export const Card = ({
  title,
  description,
  imageSrc,
  imageWidth,
  imageHeight,
  imageClassName,
}: CardProps) => {
  return (
    <div className="relative h-[400px] max-w-[512px] shrink-0 overflow-hidden rounded-md border border-[#FAFAFA0D] p-5 lg:p-8 xl:max-w-[584px]">
      <div className="bg-primary/30 absolute bottom-0 left-1/2 size-3/4 -translate-x-1/2 rounded-full blur-[160px]" />

      <div className="flex justify-between">
        <div className="flex w-3/4 flex-col gap-5">
          <h3 className="font-funnel text-xl font-bold md:text-2xl">{title}</h3>
          <p className="text-muted-foreground md:text-base">{description}</p>
        </div>

        <Button size="icon" className="shrink-0 bg-[#383838]!">
          <ArrowUpRight className="stroke-primary size-4" />
        </Button>
      </div>

      <Image
        src={imageSrc}
        alt={title}
        width={imageWidth}
        height={imageHeight}
        className={imageClassName}
      />
    </div>
  )
}
