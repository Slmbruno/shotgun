import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { Proposal, ProposalSorting, ProposalStatus } from '../types'

type Args = {
  status: ProposalStatus
  sortingMode: ProposalSorting
}

const useProposalsQuery = (args: Args) => {
  return useQuery<Proposal[]>({
    queryKey: queryKeys.adminProposalsSorted(args.status, args.sortingMode),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/proposals`)

      url.searchParams.append('sort_type', args.sortingMode)
      url.searchParams.append('proposal_status', args.status)
      url.searchParams.append('limit', '9999')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalsQuery
