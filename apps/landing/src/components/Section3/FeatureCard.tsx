import { LucideIcon } from "lucide-react"

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
}

export function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Icon className="stroke-primary size-6" />
        <h3 className="font-funnel text-lg font-semibold md:text-xl">{title}</h3>
      </div>

      <p className="text-muted-foreground text-base">{description}</p>
    </div>
  )
}
