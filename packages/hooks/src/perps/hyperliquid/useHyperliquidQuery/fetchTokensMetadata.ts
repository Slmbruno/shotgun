import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

export type TokenMetadata = {
  name: string
  denom: string
  image: string
} | null

export async function fetchTokensMetadata(
  apiBaseUrl: string,
  tokens: string[]
): Promise<Record<string, TokenMetadata>> {
  const url = new URL(
    `${apiBaseUrl}/tokens/hyperliquid_tokens_metadata?protocol=${PerpsProtocolKeys.HYPERLIQUID}`
  )

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tokens),
  })

  return handleApiResponse(res)
}
