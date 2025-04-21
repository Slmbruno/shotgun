import React from "react"

import { Card } from "./Card"

const Section2 = () => {
  return (
    <section className="relative mx-auto flex w-full flex-col gap-40 px-3 py-[72px] md:py-12 xl:py-36">
      <div className="relative mx-auto flex max-w-7xl flex-col">
        <h1 className="font-funnel mb-7 text-center text-3xl font-semibold text-balance md:mb-12 md:w-[512px] md:text-5xl lg:mb-12 lg:text-left lg:text-5xl xl:mb-8 xl:w-full">
          Trade like you know what's coming.
        </h1>

        <div className="relative flex w-full flex-col gap-9 overflow-hidden xl:flex-row">
          <Card
            title="DISCOVER TOP TRADERS"
            imageWidth={600}
            imageHeight={400}
            imageSrc="/Shotgun.Fun_LP_Terminal.png"
            imageClassName="absolute  top-8  right-0 left-4 xl:left-16 md:-bottom-8 xl:bottom-0 xl:w-[1000px]"
            description="Whether you're a beginner or a seasoned trader, our data-rich terminal makes it easy to track, filter, and copy traders."
          />

          <Card
            title="COPY THEIR MOVES"
            imageWidth={360}
            imageHeight={740}
            imageSrc="/Shotgun.Fun_LP_Bot.png"
            imageClassName="absolute  left-1/2 -translate-x-1/2 top-12  w-[240px] md:top-8 md:w-[250px] xl:w-[360px]"
            description="Your trading sidekick, always on. Whether you're copying trades, or executing your own. Do it all, on the go and on auto-pilot."
          />
        </div>
      </div>
    </section>
  )
}

export default Section2
