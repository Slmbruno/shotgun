'use client'

import React from 'react'
import Head from 'next/head'
import { toast } from 'sonner'
import { File } from 'react-feather'
import { useParams } from 'next/navigation'

import { useAddVoteMutation, useDeleteVoteMutation, useProposalQuery } from '../hooks'
import { Layout, SkeletonThread, Thread } from '../components'

import { useSettingsStore } from '../../../stores'

// interface Props {
//   lastPage?: string
// }

const ProposalPage = (/* { lastPage }: Props */) => {
  const lastPage = '' // TODO
  const params = useParams()

  const proposalId = params.proposalId as string

  const connectedWallet = useSettingsStore((s) => s.wallet)

  const { data: proposalData, isLoading } = useProposalQuery(proposalId)

  const addVoteMutation = useAddVoteMutation()
  const deleteVoteMutation = useDeleteVoteMutation()

  const title = proposalData?.title
  const description = proposalData?.description

  const handleVoteClick = async (id: string) => {
    if (!connectedWallet) {
      toast('You need to connect a wallet to vote on proposals')
      return
    }

    if (proposalData?.stats.has_voted) {
      addVoteMutation.mutate({ proposalId: id })
    } else {
      deleteVoteMutation.mutate({ proposalId: id })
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
        {proposalData ? (
          <Thread
            detailed
            data={proposalData}
            onVote={() => handleVoteClick(proposalData?.id)}
            isLoading={addVoteMutation.isPending || deleteVoteMutation.isPending}
          />
        ) : (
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
        )}
      </Layout>
    </>
  )
}

export default ProposalPage
