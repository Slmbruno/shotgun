import React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import Button from "../ui/Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"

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
    <div className="relative h-[400px] max-w-[512px] shrink-0 overflow-hidden rounded-md border border-[#FAFAFA0D] xl:h-[500px] xl:max-w-[584px]">
      <div className="bg-primary/30 absolute bottom-0 left-1/2 size-3/4 -translate-x-1/2 rounded-full blur-[160px]" />

      <div className="flex justify-between px-5 pt-5 lg:px-8 lg:pt-8">
        <div className="flex w-3/4 flex-col gap-5">
          <h3 className="font-funnel text-xl font-bold md:text-2xl">{title}</h3>
          <p className="text-muted-foreground md:text-base">{description}</p>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button size="icon" variant="secondary" className="shrink-0">
              <ArrowUpRight className="stroke-primary size-4" />
            </Button>
          </TooltipTrigger>

          <TooltipContent>
            <p>Coming soon</p>
          </TooltipContent>
        </Tooltip>
      </div>
      <div className="relative size-full">
        <Image
          src={imageSrc}
          alt={title}
          width={imageWidth}
          height={imageHeight}
          className={imageClassName}
        />
      </div>
    </div>
  )
}
