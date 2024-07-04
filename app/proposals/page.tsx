'use client'

import React, { useState } from 'react'
import Head from 'next/head'
import { Search } from 'react-feather'
import { useRouter } from 'next/navigation'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { apiBaseUrl } from '../../hooks/useCurrenciesApi'

import { Layout, StatusList } from './components'
import { Input, Skeleton } from '../../components/ui'

import { useSettingsStore } from '../../stores'
import { queryKeys } from './constants/queryKeys'
import { categoryURLPathMap, statusLabel } from './utils'
import { ProposalCategory, ProposalStatus, ProposalsGlobalStats } from './types'

interface CategoryLabel {
  id: ProposalCategory
  label: string
}

const categories: CategoryLabel[] = [
  { id: ProposalCategory.PROTOCOL, label: 'Protocol Requests' },
  { id: ProposalCategory.TOKEN, label: 'Token Requests' },
  { id: ProposalCategory.CHAIN, label: 'Chain Requests' },
  { id: ProposalCategory.FEATURE, label: 'Features' },
  { id: ProposalCategory.BUG_FIX, label: 'Reported Bugs' },
]

function Proposals() {
  const [inputValue, setInputValue] = useState<string | null>(null)
  const router = useRouter()
  const queryClient = useQueryClient()

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const walletQueryString = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.chain}`
    : ''

  const walletInitialized = true

  const globalStatsURL = walletInitialized
    ? `${apiBaseUrl}/v1/proposals-global-stats?${walletQueryString}`
    : ''

  const { data } = useQuery<ProposalsGlobalStats>({
    //TODO
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: () =>
      fetch(globalStatsURL).then((res) => {
        if (!res.ok) {
          throw new Error('There was an error fetching proposals-global-stats')
        }

        return res.json()
      }),
  })

  const handleSubmitDone = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.proposalGlobalStats })
    queryClient.invalidateQueries({ queryKey: queryKeys.proposals })
  }

  return (
    <div className="mx-auto flex w-full flex-col py-10 text-loss-focus" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Proposals</title>
      </Head>

      <Layout title="Proposals" isRoot onSubmitSuccess={handleSubmitDone}>
        <section className="mb-10">
          <h2 className="mb-3 px-4 text-base font-semibold text-text-secondary sm:mb-4 sm:px-0">
            Categories
          </h2>
          <div className="min-[600px]:grid-cols-2 grid grid-cols-1 items-start gap-4 sm:gap-6 xl:grid-cols-3">
            {categories.map((cat) => (
              <div //CARD
                key={cat.id}
                className="cursor-pointer !rounded-xl !p-3 hover:bg-hover-surface1 sm:!p-4"
                onClick={() => {
                  const categoryPathValue = categoryURLPathMap[cat.id]

                  router.push(`/proposals/${categoryPathValue}`)
                }}
              >
                <div className="flex flex-1 items-center justify-between">
                  <p className="text-base font-medium">{cat.label}</p>
                  <div className="text-base text-text-secondary">
                    {data ? data?.category[cat.id] || 0 : <Skeleton className="w-4" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between sm:mb-4">
            <h2 className="px-4 text-base font-semibold text-text-secondary sm:px-0">Status</h2>
            <Input
              prefix={<Search />}
              placeholder="Seach for a proposal"
              value={inputValue || ''}
              onChange={(e: React.FormEvent<HTMLInputElement>) =>
                setInputValue(e.currentTarget.value.trim())
              }
            />
          </div>
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <StatusList
              status={ProposalStatus.PLANNED}
              title={statusLabel.PLANNED}
              filter={inputValue}
            />
            <StatusList
              status={ProposalStatus.IN_PROGRESS}
              title={statusLabel.IN_PROGRESS}
              filter={inputValue}
            />
            <StatusList status={ProposalStatus.DONE} title={statusLabel.DONE} filter={inputValue} />
          </div>
        </section>
      </Layout>
    </div>
  )
}

export default Proposals
