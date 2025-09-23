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
