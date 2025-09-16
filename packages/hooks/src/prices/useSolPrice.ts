import { useQuery } from "@tanstack/react-query"

export const useSolPrice = (solanaApiBaseUrl: string) => {
  return useQuery({
    queryKey: ["solana-price"],
    queryFn: async () => {
      const res = await fetch(
        `${solanaApiBaseUrl}/tokens/So11111111111111111111111111111111111111112/price?price_change=false`
      )
      return (await res.json()) as { price: number }
    },
    staleTime: 30000, // 30 seconds
    gcTime: 300000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchInterval: false,
  })
}
