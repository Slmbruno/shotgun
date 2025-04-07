import { cn } from "@shotgun/utils"

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <span
      className={cn("animate-pulse rounded-md bg-white/[0.03] bg-opacity-20", className)}
      {...props}
    />
  )
}

export default Skeleton
