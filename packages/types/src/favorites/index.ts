import { z } from "zod"

import { TraderType } from ".."
import { PerpsProtocolKeys, SpotProtocolKeys } from "../protocols"

export const ActiveStatusSchema = z
  .object({
    active: z.boolean().default(true),
  })
  .strict()
  .default({ active: true })

export const FavoriteExtraDataSchema = z
  .object({
    emoji: z.string().default("✨"),
    notifications: ActiveStatusSchema,
    bubbles: ActiveStatusSchema,
    feed: ActiveStatusSchema,
  })
  .default({}) // Crucial: Defaults the entire 'extra' object to a fully-defaulted object if it's undefined/null
export type FavoriteExtraData = z.infer<typeof FavoriteExtraDataSchema>

const FavoriteBaseSchema = z.object({
  _id: z.string(),
  wallet: z.string(),
  name: z.string().optional(),
  extra: z.string().nullable(),
})

export const BackendFavoriteSchema = z.discriminatedUnion("type", [
  FavoriteBaseSchema.extend({
    type: z.literal(TraderType.SPOT),
    protocol: z.nativeEnum(SpotProtocolKeys),
  }),
  FavoriteBaseSchema.extend({
    type: z.literal(TraderType.PERPS),
    protocol: z.nativeEnum(PerpsProtocolKeys),
  }),
])

export type BackendFavorite = z.infer<typeof BackendFavoriteSchema>

export type Favorite = Omit<BackendFavorite, "extra"> & {
  extra: FavoriteExtraData
}
export const FavoritesListSchema = z.object({
  _id: z.string(),
  name: z.string(),
  type: z.union([z.literal(TraderType.SPOT), z.literal(TraderType.PERPS)]),
  favorites: z.array(z.string()),
})
export type FavoritesList = z.infer<typeof FavoritesListSchema>

export type ImportType = "gmgn" | "bullx" | "axiom" | "padre" | "photon" | "shotgun" | "unknown"

export const PhotonWalletSchema = z.object({
  address: z.string(),
  name: z.string(),
  emoji: z.string().nullable(),
  alertsOn: z.boolean(),
  tags: z.array(z.string()),
})

export const GmgnWalletSchema = z.object({
  address: z.string(),
  name: z.string(),
  emoji: z.string(),
})

export const BullxWalletSchema = z.object({
  name: z.string(),
  address: z.string(),
  emoji: z.string(),
  tags: z.array(z.string()),
})

export const AxiomWalletSchema = z.object({
  trackedWalletAddress: z.string(),
  name: z.string(),
  emoji: z.string(),
  alertsOnToast: z.boolean(),
  alertsOnBubble: z.boolean(),
  alertsOnFeed: z.boolean(),
  groups: z.array(z.string()),
  sound: z.string(),
})

export const PadreWalletSchema = z.object({
  trackedWalletAddress: z.string(),
  name: z.string().nullable(),
  emoji: z.string(),
  alertsOn: z.boolean(),
})

export const ShotgunWalletSchema = z.object({
  wallet: z.string(),
  name: z.string().nullable(),
  extra: z.object({
    emoji: z.string(),
    notifications: z.object({
      active: z.boolean(),
    }),
    bubbles: z.object({
      active: z.boolean(),
    }),
    feed: z.object({
      active: z.boolean(),
    }),
  }),
})

export type PhotonWallet = z.infer<typeof PhotonWalletSchema>
export type GmgnWallet = z.infer<typeof GmgnWalletSchema>
export type BullxWallet = z.infer<typeof BullxWalletSchema>
export type AxiomWallet = z.infer<typeof AxiomWalletSchema>
export type PadreWallet = z.infer<typeof PadreWalletSchema>
export type ShotgunWallet = z.infer<typeof ShotgunWalletSchema>

export type AnyImportWallet =
  | GmgnWallet
  | BullxWallet
  | AxiomWallet
  | PadreWallet
  | ShotgunWallet
  | PhotonWallet

export type WalletToImport = {
  address: string
  type: TraderType
  name: string | null
  protocol: SpotProtocolKeys
  extra: string | null
  lists: string[]
  existing_list: string | null
}
