import Image from "next/image"

const MarketLogo = ({
  name,
  src,
  className = "",
  isLast = false,
}: {
  name: string
  src: string
  className?: string
  isLast?: boolean
}) => {
  return (
    <div className="group relative">
      <div
        className={`-mb-6 flex items-center gap-2 rounded-full bg-transparent hover:bg-[#222223] ${!isLast ? "hover:mb-0" : "hover:-mb-6"} w-fit overflow-hidden py-2 pl-2 pr-4 transition-all duration-300 group-hover:w-auto hover:z-10 hover:mt-6`}
      >
        <Image
          src={src}
          alt={`${name}-logo`}
          width={40}
          height={40}
          className={`shrink-0 rounded-full border border-[#9AFF1C] bg-black ${className}`}
        />
        <p className="whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          {name}
        </p>
      </div>
    </div>
  )
}

export default MarketLogo
