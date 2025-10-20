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

import TwitterCommunityProfile from "../../../components/twitter/TwitterCommunityProfile"
import TwitterUserProfile from "~/components/twitter/TwitterUserProfile"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TokenMetadata } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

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

type TooltipContentProps = React.ComponentPropsWithoutRef<typeof TooltipContent>

const extractIdFromPath = (url: string, pathSegment: string) => {
  const regex = new RegExp(`/${pathSegment}/(\\d+)`)
  const match = regex.exec(url)
  return match ? match[1] : null
}

const getTwitterCommunityId = (url: string) => {
  return extractIdFromPath(url, "communities")
}

const getTweetId = (url: string) => {
  return extractIdFromPath(url, "status")
}

const getTwitterUsername = (url: string) => {
  try {
    const u = new URL(url)
    const parts = u.pathname.split("/").filter(Boolean)
    // ignore paths like /status/... or /communities/...
    if (!parts.length) return null
    return parts[0]
  } catch {
    return null
  }
}

const TokenSocials = ({ data }: Props) => {
  const tweetId = data.twitter ? getTweetId(data.twitter) : null
  const twitterUsername = data.twitter ? getTwitterUsername(data.twitter) : null
  const communityId = data.twitter ? getTwitterCommunityId(data.twitter) : null

  const renderTwitterLink = (
    url: string,
    icon: React.ReactNode,
    content: React.ReactNode,
    tooltipContentProps?: Partial<TooltipContentProps>
  ) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <a onClick={(e) => e.stopPropagation()} target="_blank" rel="noopener,noreferer" href={url}>
          {icon}
        </a>
      </TooltipTrigger>
      <TooltipContent
        onClick={(e) => e.stopPropagation()}
        {...tooltipContentProps}
        className={cn(
          "max-h-[700px] overflow-auto !bg-transparent [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          tooltipContentProps?.className
        )}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  )

  return (
    <div className="flex items-center gap-2">
      {data.address.endsWith("pump") && (
        <a
          onClick={(e) => e.stopPropagation()}
          target="_blank"
          rel="noopener,noreferer"
          href={`https://pump.fun/coin/${data.address}`}
        >
          <Pill className="stroke-foreground-tertiary size-3" />
        </a>
      )}

      {data.twitter &&
        (data.twitter.includes("/communities/")
          ? renderTwitterLink(
              data.twitter,
              <Users className="stroke-foreground-tertiary hover:stroke-foreground size-3" />,
              communityId && <TwitterCommunityProfile id={communityId} />,
              { side: "bottom", align: "end" }
            )
          : data.twitter.includes("/status/")
            ? renderTwitterLink(
                data.twitter,
                <Feather className="stroke-foreground-tertiary hover:stroke-foreground size-3" />,
                tweetId && <Tweet id={tweetId} />
              )
            : renderTwitterLink(
                data.twitter,
                <XIcon className="fill-foreground-tertiary hover:fill-foreground size-3" />,
                twitterUsername && <TwitterUserProfile username={twitterUsername} />,
                { side: "bottom", align: "end" }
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
            <Search className="size-3" />
            <span className="hidden lg:block"> TT</span>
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
            className="text-foreground-tertiary! hidden items-center text-xs lg:flex"
            href={`https://x.com/search?q=${data.address}&src=typed_query&f=live`}
          >
            <Search className="size-3" />
            <span> CA</span>
          </a>
        </TooltipTrigger>
        <TooltipContent>
          <p>Search for Contract Address on X</p>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

export default React.memo(TokenSocials)
