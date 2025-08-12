import { SpotTransaction } from "@shotgun/types/spot"

export function getMigratedTxHash(
  transactions: SpotTransaction[],
  migratedEventTime: number | undefined
): string | undefined {
  if (!migratedEventTime) return undefined
  const txs = transactions.filter((t) => t.time < migratedEventTime)
  if (!txs.length) return undefined
  return txs.at(-1)?.hash
}
