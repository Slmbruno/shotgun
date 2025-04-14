import { cn } from "@shotgun/utils"

const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <span
      className={cn("bg-opacity-20 animate-pulse rounded-md bg-white/[0.03]", className)}
      {...props}
    />
  )
}

export default Skeleton
