import React from "react"
import { Feather, Globe, Pill, Search, Users } from "lucide-react"
import FacebookIcon from "public/socials/FacebookIcon"
import InstagramIcon from "public/socials/InstagramIcon"
import PinterestIcon from "public/socials/PinterestIcon"
import TelegramIcon from "public/socials/TelegramIcon"
import TiktokIcon from "public/socials/TiktokIcon"
import XIcon from "public/socials/XIcon"
import YoutubeIcon from "public/socials/YoutubeIcon"
import { Tweet } from "react-tweet"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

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

const getTweetId = (url: string) => {
  const exec = /\/status\/(\d+)/.exec(url)
  return exec ? exec[1] : null
}

const TokenSocials = ({ data }: Props) => {
  const tweetId = data.twitter ? getTweetId(data.twitter) : null
  return (
    <div className="flex items-center gap-2">
      {data.address.endsWith("pump") && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={`https://pump.fun/coin/${data.address}`}
        >
          <Pill className="fill-foreground-tertiary size-3" />
        </a>
      )}

      {data.twitter &&
        (data.twitter.includes("/communities/") ? (
          <a
            onClick={(e) => e.stopPropagation()}
            target="_blank"
            rel="noopener,noreferer"
            href={data.twitter}
          >
            <Users className="stroke-foreground-tertiary hover:stroke-foreground size-3" />
          </a>
        ) : data.twitter.includes("/status/") ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                onClick={(e) => e.stopPropagation()}
                target="_blank"
                rel="noopener,noreferer"
                href={data.twitter}
              >
                <Feather className="stroke-foreground-tertiary hover:stroke-foreground size-3" />
              </a>
            </TooltipTrigger>
            <TooltipContent className="max-h-[700px] overflow-auto">
              {tweetId && <Tweet id={tweetId} />}
            </TooltipContent>
          </Tooltip>
        ) : (
          <a
            onClick={(e) => e.stopPropagation()}
            target="_blank"
            rel="noopener,noreferer"
            href={data.twitter}
          >
            <XIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          </a>
        ))}

      {data.website && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={data.website}
        >
          {data.website.includes("pinterest.com") ? (
            <PinterestIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          ) : data.website.includes("facebook.com") ? (
            <FacebookIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          ) : data.website.includes("instagram.com") ? (
            <InstagramIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          ) : data.website.includes("tiktok.com") ? (
            <TiktokIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          ) : data.website.includes("youtube.com") ? (
            <YoutubeIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
          ) : (
            <Globe className="stroke-foreground-tertiary hover:stroke-foreground size-3" />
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
          <TelegramIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />
        </a>
      )}

      <Tooltip>
        <TooltipTrigger>
          <a
            onClick={(e) => e.stopPropagation()}
            target="_blank"
            rel="noopener,noreferer"
            // href={`https://x.com/search?q=(${row.original.metadata.symbol} OR ${row.original.address})&src=typed_query&f=live`}
            href={`https://x.com/search?q=$${data.symbol}&src=typed_query&f=live`}
            className="text-foreground-tertiary! flex items-center text-xs"
          >
            <Search className="size-3" /> TT
          </a>
        </TooltipTrigger>
        <TooltipContent>
          <p>Search for {data.symbol} on X</p>
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger>
          <a
            onClick={(e) => e.stopPropagation()}
            target="_blank"
            rel="noopener,noreferer"
            className="text-foreground-tertiary! flex items-center text-xs"
            href={`https://x.com/search?q=${data.address}&src=typed_query&f=live`}
          >
            <Search className="size-3" /> CA
          </a>
        </TooltipTrigger>
        <TooltipContent>
          <p>Search for Contract Address on X</p>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

export default TokenSocials
