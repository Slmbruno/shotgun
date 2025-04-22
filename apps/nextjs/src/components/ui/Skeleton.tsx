import { cn } from "@shotgun/utils"

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <span
      className={cn("bg-opacity-20 bg-foreground/[0.03] animate-pulse rounded-md", className)}
      {...props}
    />
  )
}

export default Skeleton
