"use client"

import React from "react"
import Head from "next/head"
import { useParams } from "next/navigation"
import { File } from "lucide-react"
import { toast } from "sonner"

import { useAddVoteMutation, useDeleteVoteMutation, useProposalQuery } from "../_hooks"

import { Layout, SkeletonThread, Thread } from "../_components"

import { useAccountStore } from "@shotgun/zustand"

// interface Props {
//   lastPage?: string
// }

const ProposalPage = (/* { lastPage }: Props */) => {
  const lastPage = "" // TODO
  const params = useParams()

  const proposalId = params.proposalId as string

  const profile = useAccountStore((s) => s.profile)

  const { data: proposalData, isLoading } = useProposalQuery(proposalId)

  const addVoteMutation = useAddVoteMutation()
  const deleteVoteMutation = useDeleteVoteMutation()

  const title = proposalData?.title
  const description = proposalData?.description

  const handleVoteClick = (id: string) => {
    if (!profile) {
      toast.info("Connect a wallet to proceed!")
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
            onVote={() => handleVoteClick(proposalData.id)}
            isLoading={addVoteMutation.isPending || deleteVoteMutation.isPending}
          />
        ) : (
          <div className="bg-background-surface flex h-full w-full flex-1 flex-col items-center justify-center rounded-[20px]">
            <File className="stroke-foreground-tertiary mb-4 h-8 w-8" />
            <p className="text-foreground-tertiary max-w-[200px] text-center text-lg font-medium">
              The proposal with
            </p>
            <p className="text-foreground-tertiary truncate text-center text-lg font-medium">
              Id: {proposalId}
            </p>
            <p className="text-foreground-tertiary max-w-[200px] text-center text-lg font-medium">
              does not exist
            </p>
          </div>
        )}
      </Layout>
    </>
  )
}

export default ProposalPage
