import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/Carousel"

import { ChainKeys } from "@shotgun/types/chains"
import { ProtocolKeys } from "@shotgun/types/protocols"

import PortfolioStats from "./PortfolioStats"
import RankStats from "./RankStats"

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const StatsCarousel = ({ protocol, traderAddress }: Props) => (
  <Carousel
    opts={{ loop: true }}
    // plugins={[Autoplay({ delay: AUTO_PLAY_DELAY })]}
  >
    <CarouselContent>
      <CarouselItem>
        <RankStats protocol={protocol} traderAddress={traderAddress} />
      </CarouselItem>

      <CarouselItem>
        <PortfolioStats traderAddress={traderAddress} chain={ChainKeys.ARBITRUM} />
      </CarouselItem>
    </CarouselContent>

    <div className="bottom-0 flex w-full min-w-0 flex-1 items-center justify-between px-4">
      <CarouselPrevious />
      <CarouselDotButtons />
      <CarouselNext />
    </div>
  </Carousel>
)

export default StatsCarousel
