import React, { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Filter, RefreshCcw } from "lucide-react"

import MainTab from "~/components/MainTab"
import { Button, Checkbox, Input, Separator } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { marketGroups } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import { getMarketData } from "~/app/trade/spot/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import useTrenchesStore, { TRENCHES_FILTERS_DEFAULT, TrenchFilters } from "../useTrenchesStore"

interface MinMaxInputProps {
  label: string
  value?: {
    min: number | null
    max: number | null
  } | null
  minPlaceholder?: string
  maxPlaceholder?: string
  filterKey: keyof TrenchFilters
  className?: string
  currentFilter: TrenchFilters
  onChange: (filter: TrenchFilters) => void
}

const MinMaxInput: React.FC<MinMaxInputProps> = ({
  label,
  value = { min: null, max: null },
  minPlaceholder = "Min",
  maxPlaceholder = "Max",
  className = "",
  onChange,
  filterKey,
  currentFilter,
}) => {
  const [min, setMin] = useState(value?.min ?? null)
  const [max, setMax] = useState(value?.max ?? null)

  const isDesktop = useIsDesktop()

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    const numValue = val === "" ? undefined : Number(val)
    setMin(numValue ?? null)
    onChange({ ...currentFilter, [filterKey]: { min: numValue ?? null, max } })
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    const numValue = val === "" ? undefined : Number(val)
    setMax(numValue ?? null)
    onChange({ ...currentFilter, [filterKey]: { min, max: numValue ?? null } })
  }

  return (
    <div className={className}>
      <p className="text-foreground-tertiary text-xs">{label}</p>
      <div className="mt-1 flex gap-2">
        <Input
          inputSize={isDesktop ? "large" : "medium"}
          placeholder={minPlaceholder}
          className={cn("w-full", min !== null && "border-primary")}
          inputClassname={cn(min !== null ? "text-white" : "")}
          type="number"
          value={min?.toString() ?? ""}
          onChange={handleMinChange}
        />
        <Input
          inputSize={isDesktop ? "large" : "medium"}
          placeholder={maxPlaceholder}
          className={cn("w-full", max !== null && "border-primary")}
          inputClassname={cn(max !== null ? "text-white" : "")}
          type="number"
          value={max?.toString() ?? ""}
          onChange={handleMaxChange}
        />
      </div>
    </div>
  )
}

enum FilterType {
  AUDIT,
  METRICS,
  SOCIALS,
}

type Props = {
  trenchType: CurveStatus
}

const countChangedFilters = (filters: TrenchFilters, type: FilterType | "all"): number => {
  let count = 0

  if (type === "all") {
    // Markets (Protocols)
    if (Array.isArray(filters.markets) && filters.markets.length > 0) {
      count++
    }

    // Include/Exclude keywords
    if (Array.isArray(filters.include) && filters.include.some((k) => k.trim().length > 0)) {
      count++
    }
    if (Array.isArray(filters.exclude) && filters.exclude.some((k) => k.trim().length > 0)) {
      count++
    }
  } else if (type === FilterType.AUDIT) {
    if (filters.dexPaid === true) count++
    if (filters.caEndsInPump === true) count++

    const rangeFilters = [
      "curvePercent",
      "age",
      "top10Percent",
      "devPercent",
      "snipersPercent",
      "insidersPercent",
      "holders",
      "devMigrations",
    ]
    rangeFilters.forEach((key) => {
      const filter = filters[key as keyof TrenchFilters] as {
        min: number | null
        max: number | null
      }
      if (filter.min !== null || filter.max !== null) count++
    })
  } else if (type === FilterType.METRICS) {
    const metricsFilters = [
      "liquidityUsd",
      "volumeUsd",
      "marketCapUsd",
      "globalFeesSol",
      "txns",
      "buys",
      "sells",
    ]
    metricsFilters.forEach((key) => {
      const filter = filters[key as keyof TrenchFilters] as {
        min: number | null
        max: number | null
      }
      if (filter.min !== null || filter.max !== null) count++
    })
  } else {
    if (filters.twitter === true) count++
    if (filters.website === true) count++
    if (filters.telegram === true) count++
    if (filters.anySocial === true) count++
  }

  return count
}

const TrenchFiltersDialog = ({ trenchType }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [filtersType, setFiltersType] = useState<FilterType>(FilterType.AUDIT)
  const [selectedCurveStatus, setSelectedCurveStatus] = useState<CurveStatus>(trenchType)
  const [changedFilters, setChangedFilters] = useState<Set<CurveStatus>>(new Set())

  const isDesktop = useIsDesktop()

  const filters = useTrenchesStore((s) => s.filters)
  const setFiltersForType = useTrenchesStore((s) => s.actions.setFiltersForType)
  const [selectedFilters, setSelectedFilters] =
    useState<Record<CurveStatus, TrenchFilters>>(filters)

  // Sync selectedFilters with store when filters change
  useEffect(() => {
    setSelectedFilters(filters)
  }, [filters])

  const currentSelectedFilter = useMemo(
    () => selectedFilters[selectedCurveStatus],
    [selectedFilters, selectedCurveStatus]
  )

  const setCurrentSelectedFilter = (filter: TrenchFilters) => {
    setSelectedFilters((prev) => ({ ...prev, [selectedCurveStatus]: filter }))

    setChangedFilters((prev) => {
      const newSet = new Set(prev)
      newSet.add(selectedCurveStatus)
      return newSet
    })
  }

  const currentChangedFilters = useMemo(() => {
    return {
      [FilterType.AUDIT]: countChangedFilters(
        selectedFilters[selectedCurveStatus],
        FilterType.AUDIT
      ),
      [FilterType.METRICS]: countChangedFilters(
        selectedFilters[selectedCurveStatus],
        FilterType.METRICS
      ),
      [FilterType.SOCIALS]: countChangedFilters(
        selectedFilters[selectedCurveStatus],
        FilterType.SOCIALS
      ),
    }
  }, [selectedFilters, selectedCurveStatus])

  const totalChangedFilters = useMemo(() => {
    return {
      [CurveStatus.LATEST]:
        countChangedFilters(selectedFilters[CurveStatus.LATEST], FilterType.AUDIT) +
        countChangedFilters(selectedFilters[CurveStatus.LATEST], FilterType.METRICS) +
        countChangedFilters(selectedFilters[CurveStatus.LATEST], FilterType.SOCIALS) +
        countChangedFilters(selectedFilters[CurveStatus.LATEST], "all"),
      [CurveStatus.GRADUATING]:
        countChangedFilters(selectedFilters[CurveStatus.GRADUATING], FilterType.AUDIT) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATING], FilterType.METRICS) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATING], FilterType.SOCIALS) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATING], "all"),
      [CurveStatus.GRADUATED]:
        countChangedFilters(selectedFilters[CurveStatus.GRADUATED], FilterType.AUDIT) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATED], FilterType.METRICS) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATED], FilterType.SOCIALS) +
        countChangedFilters(selectedFilters[CurveStatus.GRADUATED], "all"),
    }
  }, [selectedFilters])

  const onClose = () => {
    setSelectedFilters(filters)
    setChangedFilters(new Set())
    setFiltersType(FilterType.AUDIT)
    setIsOpen(false)
  }

  const Wrapper = isDesktop ? React.Fragment : "div"

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose()
        } else {
          setIsOpen(true)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-7 lg:size-9">
          {totalChangedFilters[trenchType] > 0 && (
            <div className="bg-primary absolute top-0.5 right-0.5 flex size-1.5 items-center justify-center rounded-full text-xs text-white" />
          )}
          <Filter className="size-3 lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent
        width={isDesktop ? "lg" : "mobile"}
        className="h-dvh lg:h-[908px] lg:max-h-[calc(100vh-var(--spacing-header)-var(--spacing-footer))]"
      >
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>

        <div className="flex h-10 items-center justify-between border-b pr-4">
          <MainTab
            role="trench-filters-tab-list"
            activeTab={selectedCurveStatus}
            tabs={[
              {
                value: CurveStatus.LATEST,
                label: (
                  <div className="text-xs">
                    New Pairs
                    <span className="text-foreground-tertiary">
                      {totalChangedFilters[CurveStatus.LATEST] > 0 && (
                        <span className="text-primary">
                          {" "}
                          ({totalChangedFilters[CurveStatus.LATEST]})
                        </span>
                      )}
                    </span>
                  </div>
                ),
              },
              {
                value: CurveStatus.GRADUATING,
                label: (
                  <div className="text-xs">
                    Graduating
                    <span className="text-foreground-tertiary">
                      {totalChangedFilters[CurveStatus.GRADUATING] > 0 && (
                        <span className="text-foreground-tertiary">
                          {" "}
                          ({totalChangedFilters[CurveStatus.GRADUATING]})
                        </span>
                      )}
                    </span>
                  </div>
                ),
              },
              {
                value: CurveStatus.GRADUATED,
                label: (
                  <div className="text-xs">
                    Graduated
                    {totalChangedFilters[CurveStatus.GRADUATED] > 0 && (
                      <span className="text-foreground-tertiary">
                        {" "}
                        ({totalChangedFilters[CurveStatus.GRADUATED]})
                      </span>
                    )}
                  </div>
                ),
              },
            ]}
            onChange={setSelectedCurveStatus}
          />

          <Button
            variant="ghost"
            size="sm"
            className="text-foreground gap-2!"
            onClick={() => setCurrentSelectedFilter(TRENCHES_FILTERS_DEFAULT)}
          >
            <RefreshCcw size={12} />
            Reset
          </Button>
        </div>

        <Wrapper className="flex-1 overflow-y-auto py-3">
          <div className="flex flex-col gap-4 px-4 pb-3 lg:py-3">
            <p className="text-foreground-secondary">Protocols</p>
            <div className="flex flex-wrap gap-3">
              {marketGroups.map((marketGroup) => {
                const marketData = getMarketData(marketGroup.markets[0])

                return (
                  <Button
                    variant="outline"
                    className={cn(
                      currentSelectedFilter.markets.some((m) => marketGroup.markets.includes(m)) &&
                        "border-primary bg-primary/10 text-primary"
                    )}
                    key={marketGroup.label}
                    size={isDesktop ? "sm" : "xs"}
                    onClick={() => {
                      setCurrentSelectedFilter({
                        ...currentSelectedFilter,
                        markets: currentSelectedFilter.markets.some((m) =>
                          marketGroup.markets.includes(m)
                        )
                          ? currentSelectedFilter.markets.filter(
                              (m) => !marketGroup.markets.includes(m)
                            )
                          : [...currentSelectedFilter.markets, ...marketGroup.markets],
                      })
                    }}
                  >
                    <Image src={marketData.image} alt={marketData.label} width={12} height={12} />
                    {marketGroup.label}
                  </Button>
                )
              })}
            </div>
          </div>

          <Separator />

          <div className="flex flex-col gap-4 p-4">
            <div className="flex gap-4">
              <div className="w-full">
                <p className="text-foreground-tertiary mb-1 text-xs">Include Keyword</p>
                <Input
                  inputSize={isDesktop ? "large" : "medium"}
                  placeholder="Keyword 1,Keyword 2,..."
                  value={
                    Array.isArray(currentSelectedFilter.include)
                      ? currentSelectedFilter.include.join(",")
                      : ""
                  }
                  className={cn(
                    Array.isArray(currentSelectedFilter.include) &&
                      currentSelectedFilter.include.some((k) => k.trim().length > 0) &&
                      "border-primary"
                  )}
                  inputClassname={cn(
                    Array.isArray(currentSelectedFilter.include) &&
                      currentSelectedFilter.include.some((k) => k.trim().length > 0)
                      ? "text-white"
                      : ""
                  )}
                  onChange={(e) =>
                    setCurrentSelectedFilter({
                      ...currentSelectedFilter,
                      include: e.target.value ? e.target.value.split(",").map((k) => k.trim()) : [],
                    })
                  }
                />
              </div>

              <div className="w-full">
                <p className="text-foreground-tertiary mb-1 text-xs">Exclude Keyword</p>
                <Input
                  inputSize={isDesktop ? "large" : "medium"}
                  placeholder="Keyword 1,Keyword 2,..."
                  value={
                    Array.isArray(currentSelectedFilter.exclude)
                      ? currentSelectedFilter.exclude.join(",")
                      : ""
                  }
                  className={cn(
                    Array.isArray(currentSelectedFilter.exclude) &&
                      currentSelectedFilter.exclude.some((k) => k.trim().length > 0) &&
                      "border-primary"
                  )}
                  inputClassname={cn(
                    Array.isArray(currentSelectedFilter.exclude) &&
                      currentSelectedFilter.exclude.some((k) => k.trim().length > 0)
                      ? "text-white"
                      : ""
                  )}
                  onChange={(e) =>
                    setCurrentSelectedFilter({
                      ...currentSelectedFilter,
                      exclude: e.target.value ? e.target.value.split(",").map((k) => k.trim()) : [],
                    })
                  }
                />
              </div>
            </div>

            <MinMaxInput
              label="Bonding Curve %"
              value={currentSelectedFilter.curvePercent}
              filterKey="curvePercent"
              currentFilter={currentSelectedFilter}
              onChange={setCurrentSelectedFilter}
            />
          </div>

          <Separator />

          <div className="mb-2 flex gap-2 px-4 py-3">
            <Button
              size="sm"
              variant="filter"
              className={cn("text-xs", {
                "border-foreground/50 bg-foreground/10 text-foreground font-bold":
                  filtersType === FilterType.AUDIT,
              })}
              onClick={() => setFiltersType(FilterType.AUDIT)}
            >
              Audit
              {currentChangedFilters[FilterType.AUDIT] > 0 && (
                <span className="text-primary"> ({currentChangedFilters[FilterType.AUDIT]})</span>
              )}
            </Button>

            <Button
              size="sm"
              variant="filter"
              className={cn("text-xs", {
                "border-foreground/50 bg-foreground/10 text-foreground font-bold":
                  filtersType === FilterType.METRICS,
              })}
              onClick={() => setFiltersType(FilterType.METRICS)}
            >
              $ Metrics
              {currentChangedFilters[FilterType.METRICS] > 0 && (
                <span className="text-primary">({currentChangedFilters[FilterType.METRICS]})</span>
              )}
            </Button>
            <Button
              size="sm"
              variant="filter"
              className={cn("text-xs", {
                "border-foreground/50 bg-foreground/10 text-foreground font-bold":
                  filtersType === FilterType.SOCIALS,
              })}
              onClick={() => setFiltersType(FilterType.SOCIALS)}
            >
              Socials
              {currentChangedFilters[FilterType.SOCIALS] > 0 && (
                <span className="text-primary"> ({currentChangedFilters[FilterType.SOCIALS]})</span>
              )}
            </Button>
          </div>

          <div className="px-4 pb-3 lg:overflow-y-auto">
            {filtersType === FilterType.AUDIT ? (
              <>
                <div className="mb-4 grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={currentSelectedFilter.dexPaid ?? false}
                      onCheckedChange={() => {
                        setCurrentSelectedFilter({
                          ...currentSelectedFilter,
                          dexPaid: !currentSelectedFilter.dexPaid,
                        })
                      }}
                    />
                    Dex Paid
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={currentSelectedFilter.caEndsInPump ?? false}
                      onCheckedChange={() => {
                        setCurrentSelectedFilter({
                          ...currentSelectedFilter,
                          caEndsInPump: !currentSelectedFilter.caEndsInPump,
                        })
                      }}
                    />
                    CA ends in "pump"
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <MinMaxInput
                    label="Age (mins)"
                    value={currentSelectedFilter.age}
                    filterKey="age"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  <MinMaxInput
                    label="Top 10 Holders %"
                    value={currentSelectedFilter.top10Percent}
                    filterKey="top10Percent"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  <MinMaxInput
                    label="Dev Holdings %"
                    value={currentSelectedFilter.devPercent}
                    filterKey="devPercent"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  <MinMaxInput
                    label="Snipers %"
                    value={currentSelectedFilter.snipersPercent}
                    filterKey="snipersPercent"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  <MinMaxInput
                    label="Insiders %"
                    value={currentSelectedFilter.insidersPercent}
                    filterKey="insidersPercent"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  {/* <MinMaxInput label="Bundle %" value={filters?.bundlePercent} /> */}
                  <MinMaxInput
                    label="Holders"
                    value={currentSelectedFilter.holders}
                    filterKey="holders"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                  {/* <MinMaxInput label="Pro Traders" value={filters?.proTraders} /> */}
                  <MinMaxInput
                    label="Dev Migrations"
                    value={currentSelectedFilter.devMigrations}
                    filterKey="devMigrations"
                    currentFilter={currentSelectedFilter}
                    onChange={setCurrentSelectedFilter}
                  />
                </div>
              </>
            ) : filtersType === FilterType.METRICS ? (
              <div className="flex flex-col gap-4">
                <MinMaxInput
                  label="Liquidity ($)"
                  value={currentSelectedFilter.liquidityUsd}
                  filterKey="liquidityUsd"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
                <MinMaxInput
                  label="Volume ($)"
                  value={currentSelectedFilter.volumeUsd}
                  filterKey="volumeUsd"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
                <MinMaxInput
                  label="Market Cap ($)"
                  value={currentSelectedFilter.marketCapUsd}
                  filterKey="marketCapUsd"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />

                <MinMaxInput
                  label="Global Fees Paid (SOL)"
                  value={currentSelectedFilter.globalFeesSol}
                  filterKey="globalFeesSol"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
                <MinMaxInput
                  label="Txns"
                  value={currentSelectedFilter.txns}
                  filterKey="txns"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
                <MinMaxInput
                  label="Number of Buys"
                  value={currentSelectedFilter.buys}
                  filterKey="buys"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
                <MinMaxInput
                  label="Number of Sells"
                  value={currentSelectedFilter.sells}
                  filterKey="sells"
                  currentFilter={currentSelectedFilter}
                  onChange={setCurrentSelectedFilter}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* <MinMaxInput label="Twitter Reuses" value={filters?.twitterReuses} /> */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={currentSelectedFilter.twitter ?? false}
                      onCheckedChange={() => {
                        setCurrentSelectedFilter({
                          ...currentSelectedFilter,
                          twitter: !currentSelectedFilter.twitter,
                        })
                      }}
                    />
                    Twitter
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={currentSelectedFilter.website ?? false}
                      onCheckedChange={() => {
                        setCurrentSelectedFilter({
                          ...currentSelectedFilter,
                          website: !currentSelectedFilter.website,
                        })
                      }}
                    />
                    Website
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={currentSelectedFilter.telegram ?? false}
                      onCheckedChange={() => {
                        setCurrentSelectedFilter({
                          ...currentSelectedFilter,
                          telegram: !currentSelectedFilter.telegram,
                        })
                      }}
                    />
                    Telegram
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={currentSelectedFilter.anySocial ?? false}
                    onCheckedChange={() => {
                      setCurrentSelectedFilter({
                        ...currentSelectedFilter,
                        anySocial: !currentSelectedFilter.anySocial,
                      })
                    }}
                  />
                  At least one social
                </div>
              </div>
            )}
          </div>
        </Wrapper>

        <DialogFooter className="flex justify-end">
          <Button
            size={isDesktop ? "default" : "sm"}
            onClick={async () => {
              // Apply filters for each changed trench type
              const promises = Array.from(changedFilters).map((trenchType) =>
                setFiltersForType(trenchType, selectedFilters[trenchType])
              )
              await Promise.all(promises)
              setIsOpen(false)
            }}
          >
            Apply All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default TrenchFiltersDialog
