import { useQuery } from "@tanstack/react-query"

import { TrenchData } from "@shotgun/types/trenches"

interface Risk {
  name: string
  description: string
  value: string
}

export const useTrenchesQuery = () => {
  return useQuery<Record<string, TrenchData>>({
    queryKey: ["trenches"],
    queryFn: () => Promise.resolve({}),
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    placeholderData: {},
  })
}

export type { Risk }
