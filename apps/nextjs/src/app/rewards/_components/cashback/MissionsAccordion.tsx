import React, { useMemo } from "react"

import { Separator } from "~/components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/Accordion"
import {
  Carousel,
  CarouselContent,
  CarouselDotButtons,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/Carousel"

import {
  categoryColors,
  categoryDisplayNames,
  Mission,
  MissionCategory,
  missionTypeEmojis,
} from "@shotgun/types"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

type MissionCardProps = {
  emoji: string
  title: string
  description: string
  percent: number
  color: string
}

const MissionImage = ({ emoji }: { emoji: string }) => {
  return (
    <div
      className="flex size-[60px] shrink-0 items-center justify-center rounded-full lg:size-[120px]"
      style={{
        boxSizing: "border-box",
        background:
          "radial-gradient(50% 50% at 50% 50%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%), rgba(35,37,42,0.5)",
        border: "3px solid #23252A",
      }}
    >
      <span className="text-lg leading-none lg:text-[60px]">{emoji}</span>
    </div>
  )
}
function MissionCard({ emoji, title, description, percent, color }: MissionCardProps) {
  return (
    <div className="flex items-center justify-between rounded-xl p-4 lg:flex-col">
      <div className="flex flex-col items-center gap-1 lg:gap-2">
        <MissionImage emoji={emoji} />

        <p className="text-base font-semibold whitespace-nowrap">{title}</p>
      </div>

      <div>
        <p className="text-foreground-tertiary mb-2 h-8 overflow-hidden text-center text-xs">
          {description}
        </p>

        <div className="mb-2 w-full">
          <div className="bg-input relative h-1 w-full overflow-hidden rounded-full">
            <div
              className="absolute top-0 left-0 h-1 rounded-full transition-all"
              style={{
                width: `${percent}%`,
                background: color,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

type MissionsAccordionProps = {
  category: MissionCategory
  missions: Mission[]
}

function groupMissionsByType(missions: Mission[]) {
  return missions.reduce<Record<string, Mission[]>>((acc, mission) => {
    if (!acc[mission.type]) acc[mission.type] = []
    acc[mission.type]!.push(mission)
    return acc
  }, {})
}

export function MissionsAccordion({ category, missions }: MissionsAccordionProps) {
  const { completedCount, totalCount } = useMemo(() => {
    const completed = missions.filter((m) => m.completed).length
    return { completedCount: completed, totalCount: missions.length }
  }, [missions])

  const color = categoryColors[category]

  const isDesktop = useIsDesktop()

  const data = useMemo(() => Object.entries(groupMissionsByType(missions)), [missions])

  if (isDesktop) {
    return (
      <Accordion type="single" collapsible defaultValue="missions">
        <AccordionItem value="missions">
          <AccordionTrigger>
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-3 rounded-full" style={{ background: color }} />
                <span className="font-medium">{categoryDisplayNames[category]}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-foreground-tertiary text-sm font-medium">
                  {completedCount}/{totalCount} Missions Completed
                </span>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent>
            <div className="grid grid-cols-3 gap-6 py-6">
              {data.map(([type, group]) => (
                <div key={type} className="min-w-0">
                  <Carousel opts={{ loop: false, containScroll: "trimSnaps" }}>
                    <div className="relative flex items-center justify-center">
                      <CarouselPrevious />
                      <div className="min-w-0 flex-1">
                        <CarouselContent>
                          {group.map((mission) => {
                            const percent = mission.completed
                              ? 100
                              : Math.min(100, Math.round((mission.progress / mission.goal) * 100))
                            return (
                              <CarouselItem key={mission.id} className="min-w-0">
                                <div className="w-full">
                                  <MissionCard
                                    emoji={missionTypeEmojis[mission.type] || "🏆"}
                                    title={mission.title}
                                    description={mission.description}
                                    percent={percent}
                                    color={color}
                                  />
                                </div>
                              </CarouselItem>
                            )
                          })}
                        </CarouselContent>
                      </div>
                      <CarouselNext />
                    </div>
                    <div className="mt-2 flex justify-center">
                      <CarouselDotButtons />
                    </div>
                  </Carousel>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {data.map(([type, group], index) => (
        <>
          <div key={type} className="my-auto min-w-0">
            <Carousel opts={{ loop: false, containScroll: "trimSnaps" }}>
              <div className="relative flex items-center justify-center">
                <CarouselPrevious />
                <div className="min-w-0 flex-1">
                  <CarouselContent>
                    {group.map((mission) => {
                      const percent = mission.completed
                        ? 100
                        : Math.min(100, Math.round((mission.progress / mission.goal) * 100))
                      return (
                        <CarouselItem key={mission.id} className="min-w-0">
                          <div className="w-full">
                            <MissionCard
                              emoji={missionTypeEmojis[mission.type] || "🏆"}
                              title={mission.title}
                              description={mission.description}
                              percent={percent}
                              color={color}
                            />
                          </div>
                        </CarouselItem>
                      )
                    })}
                  </CarouselContent>
                </div>
                <CarouselNext />
              </div>
              <div className="mt-2 flex justify-center">
                <CarouselDotButtons />
              </div>
            </Carousel>
          </div>

          {index !== data.length - 1 && <Separator key={`${type}-separator`} />}
        </>
      ))}
    </div>
  )
}

export default MissionsAccordion
