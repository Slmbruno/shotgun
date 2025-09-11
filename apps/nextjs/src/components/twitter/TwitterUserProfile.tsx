"use client"

import { useMemo } from "react"
import Image from "next/image"
import { BadgeCheck, CalendarIcon } from "lucide-react"

import { useCurrencyFormatter, useTwitterProfileQuery } from "@shotgun/hooks"

import { apiBaseUrl } from "~/constants"

type Props = { username: string }

const USERNAME_RE = /^(?!.*(?:twitter|admin|search))[A-Za-z0-9_]{1,15}$/i
function isValidTwitterUsername(value: string): boolean {
  console.log(`Validating "${value}"`)
  if (typeof value !== "string") return false
  const v = value.startsWith("@") ? value.slice(1) : value
  return USERNAME_RE.test(v)
}

export default function TwitterUserProfile({ username }: Props) {
  const validUsername = isValidTwitterUsername(username) ? username : null
  const { formatDefault } = useCurrencyFormatter()
  const { data, isError } = useTwitterProfileQuery(apiBaseUrl, username, {
    enabled: !!validUsername,
  })

  const joined = useMemo(() => {
    if (!data?.created_at) return null
    const d = new Date(data.created_at)
    if (isNaN(d.getTime())) return null
    return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(d)
  }, [data?.created_at])

  if (!validUsername || isError || !data) return null

  return (
    <div className="pointer-events-auto fixed z-[9999]">
      <div className="transform" style={{ opacity: 1 }}>
        <div className="relative rounded-[13px] bg-[#425464]">
          {/* TODO FIX DIVS */}
          <div className="pointer-events-none absolute inset-0 z-10 rounded-[12px] border-[1px] border-[#425464]" />
          <div className="relative max-h-[50vh] w-[300px] overflow-y-auto rounded-[12px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="group bg-[#15202B] pb-4 text-white transition-colors duration-150 ease-in-out hover:bg-[#1E2732]">
              <div className="relative h-[90px] overflow-hidden rounded-t-[12px] bg-[#5b6075]/10 px-[16px]">
                {data.cover_image_url ? (
                  <Image
                    alt="Profile banner"
                    src={data.cover_image_url}
                    className="object-cover"
                    fill
                    sizes="300px"
                    unoptimized
                  />
                ) : null}
              </div>
              <div className="mt-[12px] flex flex-row items-start justify-between gap-[8px] px-[16px]">
                <div className="flex h-full flex-row items-center gap-[8px]">
                  {data.profile_image_url ? (
                    <Image
                      alt={data.name}
                      width={48}
                      height={48}
                      className="h-[48px] w-[48px] rounded-[8px]"
                      src={data.profile_image_url}
                      unoptimized
                    />
                  ) : null}
                  <div>
                    <div className="max-w-[190px] overflow-hidden">
                      <div className="flex items-center gap-[4px]">
                        <p className="truncate text-[16px] font-bold text-white">
                          <a
                            href={data.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cursor-pointer text-white hover:underline"
                          >
                            {data.name}
                          </a>
                        </p>
                        {data.verified ? <BadgeCheck className="size-4 text-[#6CC9FB]" /> : null}
                      </div>
                      <div className="flex items-center truncate text-sm text-[#8B98A6]">
                        <a
                          href={data.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cursor-pointer hover:text-[#8B98A6] hover:underline"
                        >
                          @{data.username}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative mt-3 max-h-[92px] min-h-[28px] overflow-hidden px-[16px] pb-[12px]">
                {data.description ? (
                  <p className="text-[15px] break-words text-[#8B98A6]">{data.description}</p>
                ) : null}
                <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[12px] bg-gradient-to-b from-transparent to-[#15202B] transition-colors duration-150 ease-in-out group-hover:to-[#1E2732]" />
              </div>
              <div className="mt-3 flex items-center gap-4 px-[16px] text-[#8B98A6]">
                {data.location ? (
                  <div className="flex items-center gap-1">
                    <i className="ri-map-pin-line text-[16px]" />
                    <span className="text-[17px] text-nowrap">{data.location}</span>
                  </div>
                ) : null}
                {joined ? (
                  <div className="flex items-center gap-1">
                    <CalendarIcon className="size-4" />
                    <span className="text-[17px] text-nowrap">Joined {joined}</span>
                  </div>
                ) : null}
              </div>
              <div className="mt-2 flex items-center gap-4 px-[16px] text-[15px]">
                <div>
                  <span className="font-bold text-white">
                    {formatDefault(data.public_metrics.following_count)}
                  </span>
                  <span className="text-[#8B98A6]"> Following</span>
                </div>
                <div>
                  <span className="font-bold text-white">
                    {formatDefault(data.public_metrics.followers_count)}
                  </span>
                  <span className="text-[#8B98A6]"> Followers</span>
                </div>
              </div>
              <div className="mt-2 flex items-center gap-4 px-[16px] text-sm">
                <a
                  href={data.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-[32px] w-full flex-row items-center justify-center rounded-full border border-[#5b6075] transition-colors duration-200 hover:bg-[#6CC9FB]/10"
                >
                  <span className="text-[14px] font-bold text-[#6CC9FB]">Visit on X</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
