'use client'

import Head from 'next/head'
import { Share } from 'react-feather'
import { parseAsStringEnum, useQueryState } from 'nuqs'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectGroup,
  SelectTrigger,
  SelectContent,
} from '../../components/ui/Select'
import FollowersTable from './FollowersTable'
import Dropdown from '../../components/Dropdown'
import MarketStatsTable from './MarketStatsTable'
import ActivityFeed from '../traders/ActivityFeed'
import TopOpenOrdersTable from './TopOpenOrdersTable'
import { Button, Image } from '../../components/ui'

import { formatAddress } from '../../utils/format'
import { MARKETS, MarketKeys } from '../../constants/markets'
import Link from 'next/link'

const Thread = () => (
  <div className="flex flex-col gap-3 px-4 py-3 text-loss-focus">
    <div className="flex justify-between gap-2">
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />
          <Image className="size-6 shrink-0 rounded-[4px] border border-border-background" alt="" />
        </div>
        <div>
          <p>
            Ansem <span>{formatAddress('0xds87yfdgff43803hd32h0dhd')}</span>
          </p>
          <p className="text-text-muted">09:12PM • Jun 19 2024</p>
        </div>
      </div>

      <button className="p-1.5 hover:bg-[#222535]">
        <Share size={12} className="shrink-0 stroke-text-muted" />
      </button>
    </div>
    <p>
      Our friends at @reflexivityres have published a comprehensive report about Real World Assets
      on Solana.
    </p>
  </div>
)

const Wrapper = ({
  route,
  title,
  children,
}: {
  route: string
  title: string
  children?: React.ReactNode
}) => (
  <div className="flex flex-col gap-4">
    <div className="flex justify-between">
      <h2 className="text-base">{title}</h2>
      <Link
        href={route}
        className="rounded-[10px] px-3 py-1.5 text-xs font-semibold text-text-secondary hover:bg-[#222535]"
      >
        Show More
      </Link>
    </div>
    {children}
  </div>
)
function Overview() {
  const [protocol, setProtocol] = useQueryState(
    'protocol',
    parseAsStringEnum(Object.values(MarketKeys)).withDefault(MarketKeys.GMX)
  )

  return (
    <div className="flex h-full w-full">
      <Head>
        <title>Overview</title>
      </Head>

      <div className="flex h-full w-[70%] flex-col px-8 py-5">
        <div className="mb-9 flex w-fit items-center gap-6">
          <h1 className="text-2xl">Overview</h1>

          <Select value={protocol} onValueChange={(val: MarketKeys) => setProtocol(val)}>
            <SelectTrigger size="sm">
              <div className="flex items-center gap-2">
                <Image
                  alt=""
                  src={MARKETS[protocol].image}
                  width={16}
                  height={16}
                  className="rounded-full"
                />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {Object.values(MarketKeys)?.map((entry, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Image
                      alt=""
                      src={MARKETS[entry].image}
                      width={16}
                      height={16}
                      className="rounded-full"
                    />
                    <SelectItem value={entry}>{entry}</SelectItem>
                  </div>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-x-7 gap-y-9">
          <Wrapper title="Most Followed Traders" route="/traders">
            <FollowersTable />
          </Wrapper>
          <Wrapper title="Top Open Orders" route="/orders">
            <TopOpenOrdersTable />
          </Wrapper>
          <Wrapper title="Market Stats" route="/market">
            <MarketStatsTable />
          </Wrapper>
          <Wrapper title="Social Feed" route="">
            <div className="rounded-xl border border-border-background">
              <Thread />
              <Thread />
              <Thread />
            </div>
          </Wrapper>
        </div>
      </div>

      <div className="flex h-full w-[30%] flex-col border-l border-border-background">
        <Dropdown name="Your Positions">
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
            <Button>Connect Wallet</Button>
          </div>
        </Dropdown>

        <Dropdown name="Your Referral Stats">
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
            <Button>Connect Wallet</Button>
          </div>
        </Dropdown>

        <Dropdown name="Global Activity Feed">
          <ActivityFeed />
        </Dropdown>
      </div>

      {/* <Accordion
        type="multiple"
        defaultValue={['item-1', 'item-2', 'item-3']}
        className="flex h-full w-[30%] flex-col border-l border-border-background"
      >
        <AccordionItem value="item-1 ">
          <AccordionTrigger>Your Referral Stats</AccordionTrigger>
          <AccordionContent>
            <div className="flex h-full flex-col items-center justify-center">
              <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
              <Button>Connect Wallet</Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-2">
          <AccordionTrigger>Your Positions</AccordionTrigger>
          <AccordionContent>
            <div className="flex h-full flex-col items-center justify-center">
              <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
              <Button>Connect Wallet</Button>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="item-3">
          <AccordionTrigger>Global Activiy Feed</AccordionTrigger>
          <AccordionContent>
            <ActivityFeed />
          </AccordionContent>
        </AccordionItem>
      </Accordion> */}
    </div>
  )
}

export default Overview
