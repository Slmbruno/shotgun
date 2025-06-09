import React from "react"
import Image from "next/image"

interface FeatureCardProps {
  title: string
  value: string
  description: string
}

const FeatureCard = ({ title, value, description }: FeatureCardProps) => (
  <div className="flex flex-col items-center gap-2.5 text-center md:items-start md:text-start">
    <div className="border-foreground/20 text-accent-foreground w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium md:px-3 md:py-1 lg:px-5 lg:py-2 xl:text-lg">
      {title}
    </div>
    <p className="font-funnel text-4xl font-semibold whitespace-nowrap md:text-5xl lg:text-6xl xl:text-7xl">
      {value}
    </p>
    <p className="text-muted-foreground">{description}</p>
  </div>
)

const Section2 = () => {
  return (
    <section className="relative mx-auto flex w-full flex-col">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-24 px-8 md:items-start md:gap-16 lg:px-32 xl:px-0">
        <div className="bg-primary/20 absolute top-1/2 -left-16 size-[495px] -translate-y-1/2 rounded-full blur-[160px]" />

        <h1 className="font-funnel text-center text-4xl font-semibold md:w-5/9 md:text-left md:text-5xl lg:w-2/3 lg:text-6xl xl:w-1/2 xl:text-7xl">
          Unbeatable speed while stacking{" "}
          <span className="inline-flex items-center gap-2 align-middle">
            <Image
              src="/Solana_Logo.png"
              alt="SOL"
              width={74}
              height={74}
              className="inline-block size-8 md:size-[46px] lg:size-[56px] xl:size-[74px]"
            />
            SOL
          </span>
        </h1>

        <div className="flex flex-col justify-between gap-11 md:flex-row md:gap-20">
          <FeatureCard
            title="Fastest Execution"
            value="≤ 1 block"
            description="No delay. Your trades land in ≤ 1 block. Just like magic."
          />
          <FeatureCard
            title="Lowest fees"
            value="0.005"
            description="Premium features with unbeatable fees. No surprises."
          />
          <FeatureCard
            title="Get Cashback"
            value="40%"
            description="Up to 40% cashback on all your trading fees, no strings attached."
          />
        </div>
      </div>
    </section>
  )
}

export default Section2
