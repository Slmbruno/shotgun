import React from "react"
import { LucideIcon } from "lucide-react"

import { cn } from "@shotgun/utils"

type BottomNavigationItem = {
  onClick: () => void
  Icon: LucideIcon
  label: string
}

const NavItem = ({ onClick, Icon, label, active }: BottomNavigationItem & { active: boolean }) => {
  return (
    <button
      className={cn(
        "relative flex flex-1 flex-col items-center justify-center gap-1 px-4 pt-2.5 pb-1.5",
        {
          "text-primary": active,
          "text-foreground-secondary": !active,
        }
      )}
      onClick={onClick}
    >
      <Icon className="size-4" />
      <p className="text-xs font-medium">{label}</p>
      <div
        className={cn(
          "absolute inset-x-0 top-0 w-full",
          active ? "bg-primary h-0.5" : "bg-border h-px"
        )}
      />
    </button>
  )
}

const BottomNavigation = ({
  items,
  activeItem,
}: {
  items: BottomNavigationItem[]
  activeItem: (typeof items)[number]["label"]
}) => {
  return (
    <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between lg:hidden">
      {items.map((item) => (
        <NavItem
          key={item.label}
          onClick={item.onClick}
          Icon={item.Icon}
          label={item.label}
          active={item.label === activeItem}
        />
      ))}
    </div>
  )
}

export default BottomNavigation
