import React, { useState } from 'react'
import Head from 'next/head'
import { Search } from 'react-feather'
import { GetServerSideProps } from 'next'

import { Input } from 'domains/common/components/ui'
import { AdminTable } from 'domains/Proposals/components'

import { apiBaseUrl } from 'lib/api'
import { statusLabel } from 'domains/Proposals/utils'
import { ProposalStatus } from 'domains/Proposals/types'

function ProposalsAdminPage() {
  const [inputValue, setInputValue] = useState<string | null>(null)

  return (
    <>
      <Head>
        <title>Proposals Admin Panel</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>

      <div className="mx-4 mb-8 flex items-center justify-between sm:mx-0">
        <h1 className="ml-3 text-2xl font-bold">Proposals Admin Panel</h1>
        <Input
          prefix={<Search />}
          placeholder="Search"
          value={inputValue || ''}
          onChange={(e: React.FormEvent<HTMLInputElement>) => setInputValue(e.currentTarget.value)}
        />
      </div>
      <div className="flex flex-col gap-4">
        <AdminTable
          status={ProposalStatus.PLANNED}
          title={statusLabel.PLANNED}
          filter={inputValue}
        />
        <AdminTable
          status={ProposalStatus.IN_PROGRESS}
          title={statusLabel.IN_PROGRESS}
          filter={inputValue}
        />
        <AdminTable status={ProposalStatus.DONE} title={statusLabel.DONE} filter={inputValue} />
      </div>
    </>
  )
}

export default ProposalsAdminPage

export const getServerSideProps: GetServerSideProps<{ authorized: boolean }> = async ({
  query,
}) => {
  const token = query.a

  const authData = await fetch(`${apiBaseUrl}/v1/users/admin/${token}`)
    .then((res) => {
      if (!res.ok) return null

      return res.json()
    })
    .then((data) => data as { authorization: string })

  if (!authData || authData.authorization !== 'success') {
    return {
      notFound: true,
    }
  }

  return { props: { authorized: true } }
}
