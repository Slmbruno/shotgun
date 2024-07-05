'use client'

import React from 'react'
import Head from 'next/head'
import { toast } from 'sonner'
import { File } from 'react-feather'
import { useParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'

import { useAddVoteMutation, useDeleteVoteMutation } from '../hooks'

import { Layout, SkeletonThread, Thread } from '../components'

import { Proposal as IProposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

interface Props {
  lastPage?: string
}

function Proposal({ lastPage }: Props) {
  const params = useParams()

  const proposalId = params.proposalId

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const walletQueryString = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.chain}`
    : ''

  const url = `${apiBaseUrl}/v1/proposals/${proposalId}?${walletQueryString}`

  const queryKey = queryKeys.proposal(proposalId)

  const { data: proposalData, isLoading } = useQuery<IProposal>({
    queryKey,
    queryFn: () =>
      fetch(url).then((res) => {
        if (!res.ok) {
          return null
        }

        return res.json()
      }),
  })

  const title = proposalData?.title
  const description = proposalData?.description

  const { mutate: addVoteMutation, isPending: isAddLoading } = useAddVoteMutation()
  const { mutate: deleteVoteMutation, isPending: isDeleteLoading } = useDeleteVoteMutation()

  const handleVoteClick = async (id: string) => {
    if (!connectedWallet) {
      toast('You need to connect a wallet to vote on proposals')
      return
    }

    if (proposalData?.stats.has_voted) {
      deleteVoteMutation({ proposalId: id })
    } else {
      addVoteMutation({ proposalId: id })
    }
  }

  if (isLoading) {
    return (
      <Layout title="Thread Information" previousPage={lastPage}>
        <SkeletonThread />
      </Layout>
    )
  }

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="title" content={title} />
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
      </Head>
      <Layout title="Thread Information" previousPage={lastPage}>
        {!proposalData ? (
          <div className="flex h-full w-full flex-1 flex-col items-center justify-center rounded-[20px] bg-background-surface">
            <File className="mb-4 h-8 w-8 stroke-secondary" />
            <p className="max-w-[200px] text-center text-lg font-medium text-text-secondary">
              The proposal with
            </p>
            <p className="truncate text-center text-lg font-medium text-text-secondary">
              Id: {proposalId}
            </p>
            <p className="max-w-[200px] text-center text-lg font-medium text-text-secondary">
              does not exist
            </p>
          </div>
        ) : (
          <Thread
            detailed
            data={proposalData as IProposal}
            onVote={() => handleVoteClick(proposalData?.id)}
            isLoading={isAddLoading || isDeleteLoading}
          />
        )}
      </Layout>
    </>
  )
}

export default Proposal
