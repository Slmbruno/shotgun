import { useQuery } from "@tanstack/react-query"

import { Kol } from "@shotgun/types/spot"

type RawKol = [number, string[], string, string, string, string]

function xorBytes(buf: Uint8Array, key: Uint8Array): Uint8Array {
  const out = new Uint8Array(buf.length)

  for (let i = 0; i < buf.length; i++) {
    out[i] = buf[i]! ^ key[i % key.length]!
  }

  return out
}

export default function useKolsDataQuery(baseUrl: string) {
  const { data, ...rest } = useQuery({
    queryKey: ["kols"],
    queryFn: async (): Promise<{ kolData: Kol[]; kols: Record<string, Kol> }> => {
      const res = await fetch(`${baseUrl}/data/kols/fast`)

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`)
      }

      const arrayBuf = await res.arrayBuffer()
      const full = new Uint8Array(arrayBuf)

      const key = full.slice(0, 4)
      const body = full.slice(4)
      const xored = xorBytes(body, key)

      const jsonString = new TextDecoder().decode(xored)
      const rawData = JSON.parse(jsonString) as RawKol[]

      const kolData = rawData.map((item: RawKol) => {
        let avatar = item[2]

        if (avatar === "png" || avatar === "jpg") {
          const mainWallet = item[1][item[0]]!
          avatar = `https://shotgun.fra1.cdn.digitaloceanspaces.com/kols/${mainWallet}.${avatar}`
        }

        return {
          mainWallet: item[1][item[0]]!,
          wallets: item[1],
          avatar,
          name: item[3],
          twitter: item[4],
          telegram: item[5],
        }
      })

      const kols = kolData.reduce(
        (acc: Record<string, Kol>, item: Kol) => {
          acc[item.mainWallet] = item
          return acc
        },
        {} as Record<string, Kol>
      )

      return { kolData, kols }
    },
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  })

  if (!data) return { kolData: [] as Kol[], kols: {} as Record<string, Kol>, ...rest }

  return { ...data, ...rest }
}
