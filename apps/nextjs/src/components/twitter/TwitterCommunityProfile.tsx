"use client"

import { useMemo } from "react"
import Image from "next/image"
import { BadgeCheck, CalendarIcon } from "lucide-react"

import { useCurrencyFormatter, useTwitterCommunityQuery } from "@shotgun/hooks"

import { apiBaseUrl } from "~/constants"

type Props = { id: string }

export default function TwitterCommunityProfile({ id }: Props) {
  const { formatDefault } = useCurrencyFormatter()
  const { data, isError } = useTwitterCommunityQuery(apiBaseUrl, id)

  const created = useMemo(() => {
    if (!data?.created_at) return null
    const d = new Date(data.created_at)
    if (isNaN(d.getTime())) return null
    return new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(d)
  }, [data?.created_at])

  if (isError || !data) return null

  const communityUrl = `https://x.com/i/communities/${encodeURIComponent(id)}`

  return (
    <div className="pointer-events-auto fixed z-[9999]">
      <div className="transform" style={{ opacity: 1 }}>
        <div className="relative rounded-[13px] bg-[#425464]">
          {/* TODO FIX DIVS */}
          <div className="pointer-events-none absolute inset-0 z-10 rounded-[12px] border-[1px] border-[#425464]" />
          <div className="relative max-h-[50vh] w-[300px] overflow-y-auto rounded-[12px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="group bg-[#15202B] pb-4 text-white transition-colors duration-150 ease-in-out hover:bg-[#1E2732]">
              <div className="relative h-[120px] overflow-hidden rounded-t-[12px] bg-[#5b6075]/10 px-[16px]">
                {data.cover_image_url ? (
                  <Image
                    alt="Community banner"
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
                  <div className="flex flex-col items-start justify-start gap-[2px]">
                    <div className="flex items-center gap-[4px]">
                      <p className="truncate text-[16px] font-bold text-white">
                        <a
                          href={communityUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cursor-pointer text-white hover:underline"
                        >
                          {data.name}
                        </a>
                      </p>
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
              <div className="mt-2 flex items-center gap-4 px-[16px] text-[15px]">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-white">{formatDefault(data.member_count)}</span>
                  <span className="text-[#8B98A6]"> Members</span>
                </div>
              </div>
              <div className="mx-[16px] mt-3 flex flex-col items-start justify-start gap-1 border-t-[1px] border-[#5b6075] pt-3">
                <span className="text-[14px] text-[#8B98A6]">Created by</span>
                <div className="flex flex-row items-center gap-[6px]">
                  {data.creator.profile_image_url ? (
                    <Image
                      alt={data.creator.name}
                      width={34}
                      height={34}
                      className="h-[34px] w-[34px] rounded-full"
                      src={data.creator.profile_image_url}
                      unoptimized
                    />
                  ) : null}
                  <div className="flex flex-col items-start justify-start gap-[2px]">
                    <div className="-mb-[2px] flex items-center justify-start gap-1">
                      <a
                        href={data.creator.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cursor-pointer hover:underline"
                      >
                        <span className="text-[14px] font-bold text-white">
                          {data.creator.name}
                        </span>
                      </a>
                      {data.creator.verified ? (
                        <BadgeCheck className="size-4 text-[#6CC9FB]" />
                      ) : null}
                    </div>
                    <div className="flex items-center">
                      <a
                        href={data.creator.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cursor-pointer text-[14px] text-[#8B98A6] hover:underline"
                      >
                        @{data.creator.username}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-[8px] flex items-center gap-1 px-[16px]">
                <CalendarIcon className="size-4 text-[#8B98A6]" />
                {created ? (
                  <span className="text-[14px] text-[#8B98A6]">Created {created}</span>
                ) : null}
              </div>
              <div className="mt-3 flex items-center gap-4 px-[16px] text-sm">
                <a
                  href={communityUrl}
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
