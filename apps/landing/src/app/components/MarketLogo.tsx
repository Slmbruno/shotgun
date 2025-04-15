import Image from "next/image"

import { cn } from "@shotgun/utils"

type Props = {
  name: string
  src: string
  className?: string
  isLast?: boolean
}

const MarketLogo = ({ name, src, className = "", isLast = false }: Props) => {
  return (
    <div className="group relative">
      <div
        className={cn(
          "group-hover:z-10 group-hover:mt-6 group-hover:w-auto",
          "-mb-6 flex items-center gap-2 rounded-full bg-transparent hover:bg-[#222223]",
          "w-fit overflow-hidden py-2 pr-4 pl-2 transition-all duration-300",
          !isLast ? "hover:mb-0" : "hover:-mb-6"
        )}
      >
        <Image
          src={src}
          alt={`${name}-logo`}
          width={40}
          height={40}
          className={cn("border-primary shrink-0 rounded-full border-2 bg-black", className)}
        />
        <p className="whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {name}
        </p>
      </div>
    </div>
  )
}

export default MarketLogo
