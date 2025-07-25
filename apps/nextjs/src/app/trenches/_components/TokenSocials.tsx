import React from "react"
import Image from "next/image"
import { Feather, Globe, Instagram, Music2, Pill, Search, Users, Youtube } from "lucide-react"

import { TokenMetadata } from "@shotgun/types/trending"

type Props = {
  data: Omit<
    TokenMetadata,
    | "curve_status"
    | "migrated_time"
    | "decimals"
    | "created_time"
    | "dev_address"
    | "description"
    | "name"
    | "image"
  >
}

const TokenSocials = ({ data }: Props) => {
  return (
    <div className="flex items-center gap-2">
      {data.address.endsWith("pump") && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={`https://pump.fun/coin/${data.address}`}
        >
          <Pill className="stroke-muted-foreground size-3" />
        </a>
      )}

      {data.twitter && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={data.twitter}
        >
          {data.twitter.includes("/communities/") ? (
            <Users className="stroke-muted-foreground hover:stroke-foreground size-3" />
          ) : data.twitter.includes("/status/") ? (
            <Feather className="stroke-muted-foreground hover:stroke-foreground size-3" />
          ) : (
            <Image src="/X.svg" alt="X" width={10} height={10} />
          )}
        </a>
      )}

      {data.website && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={data.website}
        >
          {data.website.includes("pinterest.com") ? (
            <></>
          ) : data.website.includes("instagram.com") ? (
            <Instagram className="stroke-muted-foreground hover:stroke-foreground size-3" />
          ) : data.website.includes("tiktok.com") ? (
            <Music2 className="stroke-muted-foreground hover:stroke-foreground size-3" />
          ) : data.website.includes("youtube.com") ? (
            <Youtube className="stroke-muted-foreground hover:stroke-foreground size-3" />
          ) : (
            <Globe className="stroke-muted-foreground hover:stroke-foreground size-3" />
          )}
        </a>
      )}

      {data.telegram && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={data.telegram}
        >
          <Image
            src="/Telegram.png"
            className="stroke-muted-foreground size-3"
            alt="logo"
            width={12}
            height={12}
          />
        </a>
      )}

      <a
        onClick={(e) => e.stopPropagation()}
        target="_blank"
        rel="noopener,noreferer"
        // href={`https://x.com/search?q=(${row.original.metadata.symbol} OR ${row.original.address})&src=typed_query&f=live`}
        href={`https://x.com/search?q=${data.symbol}&src=typed_query&f=live`}
        className="text-muted-foreground! flex items-center text-xs"
      >
        <Search className="size-3" /> TT
      </a>

      <a
        onClick={(e) => e.stopPropagation()}
        target="_blank"
        rel="noopener,noreferer"
        className="text-muted-foreground! flex items-center text-xs"
        href={`https://x.com/search?q=${data.address}&src=typed_query&f=live`}
      >
        <Search className="size-3" /> CA
      </a>
    </div>
  )
}

export default TokenSocials
