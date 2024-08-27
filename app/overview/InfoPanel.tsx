'use client'

import React from 'react'

import useGlobalActivityFeedQuery from './hooks/useGlobalActivityFeedQuery'

import MyOrdersTable from './MyOrdersTable'
import ActivityFeed from '../traders/ActivityFeed'
import ConnectButton from '../../components/ConnectButton'

import { useCurrencyFormat } from '../../hooks'
import { useSettingsStore } from '../../stores'
import { parseAsStringEnum, useQueryState } from 'nuqs'
import { envEnabledProtocols } from '../../constants/markets'
// import * as Accordion from '../../components/ui/Accordion'
import Dropdown from '../../components/Dropdown'
import useReferralStatsQuery from '../referral/hooks/useReferralStatsQuery'
import useGetUserAccount from '../traders/Favorites/useGetUserAccount'
import { copyClipboard } from '../../utils'

const InfoPanel = () => {
  const [protocol] = useQueryState('protocol', parseAsStringEnum(envEnabledProtocols)) // Is it better this way or pass dow through props
  const activityFeedQuery = useGlobalActivityFeedQuery(20, protocol)

  const { formatCurrency } = useCurrencyFormat()

  const wallet = useSettingsStore((s) => s.wallet)

  const referralQuery = useReferralStatsQuery()
  const userQuery = useGetUserAccount()

  return (
    // <Accordion.Accordion
    //   type="multiple"
    //   className="h-full w-[455px] flex-col border-l border-border-background"
    //   defaultValue={['item-1', 'item-2', 'item-3']}
    // >
    //   <Accordion.AccordionItem value="item-2">
    //     <Accordion.AccordionTrigger>Your Positions</Accordion.AccordionTrigger>
    //     <Accordion.AccordionContent>
    //       {wallet ? (
    //         <MyOrdersTable />
    //       ) : (
    //         <div className="flex h-full flex-col items-center justify-center">
    //           <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
    //           <ConnectButton />
    //         </div>
    //       )}
    //     </Accordion.AccordionContent>
    //   </Accordion.AccordionItem>

    //   <Accordion.AccordionItem value="item-1">
    //     <Accordion.AccordionTrigger>Your Referral Stats</Accordion.AccordionTrigger>
    //     <Accordion.AccordionContent>
    //       {wallet ? (
    //         <div className="flex h-full flex-col text-loss-focus">
    //           <div className="flex items-center justify-between border-b border-border-background px-4 py-3">
    //             <div className="flex gap-5">
    //               <div>
    //                 <p className="mb-1 text-text-secondary">Referral Points</p>
    //                 <p className="font-semibold">
    //                   123.42 <span className="text-text-muted">/180</span>
    //                 </p>
    //               </div>
    //             </div>

    //             <div className="grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-primary">
    //               Tier 1
    //             </div>
    //           </div>

    //           <div className="flex items-center justify-between px-3 py-2">
    //             <p className="text-text-secondary">Referral Code</p>

    //             <div className="flex items-center gap-2 rounded-xl border border-border py-1.5 pl-3 pr-1.5">
    //               <p className="truncate">af345432r5sdr3425egfreg34wf25t1</p>
    //               <button className="rounded-md bg-[#25293D] px-2 py-1 font-semibold text-primary">
    //                 Copy
    //               </button>
    //             </div>
    //           </div>

    //           <div className="h-2 w-full bg-border-background" />

    //           <div className="flex justify-between border-b border-border-background p-3">
    //             <p className="text-text-secondary">Total Volume</p>
    //             <p>{formatCurrency(113214.65)}</p>
    //           </div>
    //           <div className="flex justify-between border-b border-border-background p-3">
    //             <p className="text-text-secondary">Volume Per Trade</p>
    //             <p>{formatCurrency(2600.23)}</p>
    //           </div>
    //           <div className="flex border-b border-border-background">
    //             <div className="flex flex-1 justify-between border-r border-border-background p-3">
    //               <p className="text-text-secondary">Users</p>
    //               <p>12</p>
    //             </div>
    //             <div className="flex flex-1 justify-between border-r border-border-background p-3">
    //               <p className="text-text-secondary">Trades</p>
    //               <p>34</p>
    //             </div>
    //             <div className="flex flex-1 justify-between p-3">
    //               <p className="text-text-secondary">Sign Ups</p>
    //               <p>11</p>
    //             </div>
    //           </div>
    //         </div>
    //       ) : (
    //         <div className="flex h-full flex-col items-center justify-center">
    //           <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
    //           <ConnectButton />
    //         </div>
    //       )}
    //     </Accordion.AccordionContent>
    //   </Accordion.AccordionItem>

    //   <Accordion.AccordionItem value="item-3">
    //     <Accordion.AccordionTrigger>Global Activiy Feed</Accordion.AccordionTrigger>
    //     <Accordion.AccordionContent>
    //       <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
    //     </Accordion.AccordionContent>
    //   </Accordion.AccordionItem>
    // </Accordion.Accordion>

    <div className="flex h-full w-[455px] flex-col border-l border-border-background">
      <Dropdown name="Your Positions">
        {wallet ? (
          <MyOrdersTable />
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">CHECK YOUR CURRENT POSITIONS</p>
            <ConnectButton />
          </div>
        )}
      </Dropdown>

      <Dropdown name="Your Referral Stats">
        {wallet ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-border-background px-4 py-3">
              <div className="flex gap-5">
                <div>
                  <p className="mb-1 text-text-secondary">Referral Points</p>
                  <p className="font-semibold">
                    {referralQuery.data?.total_points} <span className="text-loss-focus">/180</span>
                  </p>
                </div>
              </div>

              <div className="grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-primary">
                Tier 1
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-text-secondary">Referral Code</p>

              <div className="flex items-center gap-2 rounded-xl border border-border py-1.5 pl-3 pr-1.5">
                <p className="truncate">{userQuery.data?.referral_link}</p>
                <button
                  onClick={() => copyClipboard(userQuery.data?.referral_link || '')}
                  className="rounded-md bg-[#25293D] px-2 py-1 font-semibold text-primary"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="h-2 w-full bg-border-background" />

            <div className="flex justify-between border-b border-border-background p-3">
              <p className="text-text-secondary">Total Volume</p>
              <p>{formatCurrency(referralQuery.data?.total_volume || '')}</p>
            </div>
            <div className="flex justify-between border-b border-border-background p-3 text-loss-focus">
              <p>Volume Per Trade</p>
              <p>{formatCurrency(2600.23)}</p>
            </div>
            <div className="flex border-b border-border-background">
              <div className="flex flex-1 justify-between border-r border-border-background p-3">
                <p className="text-text-secondary">Users</p>
                <p>{referralQuery.data?.total_users}</p>
              </div>
              <div className="flex flex-1 justify-between border-r border-border-background p-3">
                <p className="text-text-secondary">Trades</p>
                <p>{referralQuery.data?.total_orders}</p>
              </div>
              <div className="flex flex-1 justify-between p-3 text-loss-focus">
                <p>Sign Ups</p>
                <p>{11}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <p className="mb-6 text-center">GET STARTED WITH YOUR FIRST REFERRAL AND EARN FEES</p>
            <ConnectButton />
          </div>
        )}
      </Dropdown>

      <Dropdown name="Global Activity Feed">
        <ActivityFeed data={activityFeedQuery.data} isLoading={activityFeedQuery.isLoading} />
      </Dropdown>
    </div>
  )
}

export default InfoPanel
