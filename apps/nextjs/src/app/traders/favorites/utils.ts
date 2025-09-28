import { toast } from "sonner"

import type { Kol } from "@shotgun/constants/kolsData"
import { TraderType } from "@shotgun/types"
import {
  AnyImportWallet,
  AxiomWallet,
  AxiomWalletSchema,
  BullxWallet,
  BullxWalletSchema,
  Favorite,
  FavoritesList,
  GmgnWallet,
  GmgnWalletSchema,
  ImportType,
  PadreWallet,
  PadreWalletSchema,
  PhotonWallet,
  PhotonWalletSchema,
  ShotgunWallet,
  ShotgunWalletSchema,
  WalletToImport,
} from "@shotgun/types/favorites"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { getRandomEmoji } from "@shotgun/utils"

const convertWalletName = (
  wallet: string,
  kols: Record<string, Kol>,
  name?: string | null
): string | null => {
  if (!name || name === "Rename wallet") return kols[wallet]?.name ?? null

  return name
}

const convertWalletEmoji = (emoji?: string | null): string => {
  if (!emoji) return getRandomEmoji()

  return emoji
}

function convertWalletAddress(wallet: AnyImportWallet): string {
  if ("address" in wallet) return wallet.address
  if ("trackedWalletAddress" in wallet) return wallet.trackedWalletAddress
  if ("wallet" in wallet) return wallet.wallet

  throw new Error("Could not determine wallet address for the given input.")
}

function convertWalletLists(wallet: AnyImportWallet): string[] {
  if ("tags" in wallet) return wallet.tags
  if ("groups" in wallet) return wallet.groups
  return []
}

function convertWalletExtra(wallet: AnyImportWallet): string {
  let extraContent: ShotgunWallet["extra"]

  if ("extra" in wallet) {
    extraContent = wallet.extra
  } else {
    let feedActive: boolean
    let bubblesActive: boolean
    let notificationsActive: boolean

    if ("alertsOnToast" in wallet) {
      feedActive = wallet.alertsOnFeed
      bubblesActive = wallet.alertsOnBubble
      notificationsActive = wallet.alertsOnToast
    } else if ("alertsOn" in wallet) {
      feedActive = wallet.alertsOn
      bubblesActive = wallet.alertsOn
      notificationsActive = wallet.alertsOn
    } else {
      feedActive = true
      bubblesActive = true
      notificationsActive = true
    }

    extraContent = {
      emoji: convertWalletEmoji(wallet.emoji),
      notifications: { active: notificationsActive },
      feed: { active: feedActive },
      bubbles: { active: bubblesActive },
    }
  }

  return JSON.stringify(extraContent)
}

export const convertImportedWallet = (
  wallet: AnyImportWallet,
  kols: Record<string, Kol>
): WalletToImport => {
  const walletAddress = convertWalletAddress(wallet)
  return {
    address: walletAddress,
    name: convertWalletName(walletAddress, kols, wallet.name),
    existing_list: null,
    type: TraderType.SPOT,
    protocol: SpotProtocolKeys.SOLANA,
    lists: convertWalletLists(wallet),
    extra: convertWalletExtra(wallet),
  }
}

export const walletImportValidations: Record<
  ImportType,
  { validate: (item: unknown) => item is AnyImportWallet }
> = {
  // Order matters to prevent photon from being detected as bullx
  photon: {
    validate: (item: unknown): item is PhotonWallet => PhotonWalletSchema.safeParse(item).success,
  },
  gmgn: {
    validate: (item: unknown): item is GmgnWallet => GmgnWalletSchema.safeParse(item).success,
  },
  bullx: {
    validate: (item: unknown): item is BullxWallet => BullxWalletSchema.safeParse(item).success,
  },
  axiom: {
    validate: (item: unknown): item is AxiomWallet => AxiomWalletSchema.safeParse(item).success,
  },
  padre: {
    validate: (item: unknown): item is PadreWallet => PadreWalletSchema.safeParse(item).success,
  },
  shotgun: {
    validate: (item: unknown): item is ShotgunWallet => ShotgunWalletSchema.safeParse(item).success,
  },
  unknown: {
    validate: (item: unknown): item is AnyImportWallet => false,
  },
}

export const detectImportType = (input: string): ImportType => {
  try {
    const data = JSON.parse(input) as unknown

    if (!Array.isArray(data) || data.length === 0) {
      return "unknown"
    }

    const firstItem = data[0] as unknown

    for (const [type, config] of Object.entries(walletImportValidations)) {
      if (type !== "unknown" && config.validate(firstItem)) {
        return type as ImportType
      }
    }

    return "unknown"
  } catch {
    return "unknown"
  }
}

export const parseImportData = (input: string, type: ImportType): AnyImportWallet[] | null => {
  if (type === "unknown") return null

  try {
    const data = JSON.parse(input) as unknown[]

    if (!Array.isArray(data)) return null

    const config = walletImportValidations[type]

    return data.filter(config.validate)
  } catch {
    return null
  }
}

export const exportWallets = (
  list: FavoritesList | null,
  favorites: Favorite[] | undefined,
  kols: Record<string, Kol>
) => {
  if (!list) {
    // Export all favorites if no list is selected
    const allWallets =
      favorites?.map((favorite) => ({
        wallet: favorite.wallet,
        name: favorite.name ?? kols[favorite.wallet]?.name ?? null,
        extra: favorite.extra,
      })) || []

    navigator.clipboard
      .writeText(JSON.stringify(allWallets, null, 2))
      .then(() => toast.success("All wallets exported to clipboard"))
      .catch(() => toast.error("Failed to copy to clipboard"))
    return
  }

  // Export favorites from selected list
  const listWallets =
    favorites
      ?.filter((favorite) => list.favorites.includes(favorite._id))
      .map((favorite) => ({
        wallet: favorite.wallet,
        name: favorite.name ?? kols[favorite.wallet]?.name ?? null,
        extra: favorite.extra,
      })) || []

  navigator.clipboard
    .writeText(JSON.stringify(listWallets, null, 2))
    .then(() => toast.success(`${list.name} wallets exported to clipboard`))
    .catch(() => toast.error("Failed to copy to clipboard"))
}
