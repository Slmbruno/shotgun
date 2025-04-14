import { Skeleton } from "../../../../components/ui"

const SkeletonThread = () => (
  <div className="bg-background-surface flex flex-col gap-5 rounded-3xl p-4 lg:gap-6">
    <div className="flex items-center">
      <Skeleton className="h-20 w-14 rounded-xl" />

      <div className="ml-6 flex-1">
        <Skeleton className="mb-3 w-24" />
        <Skeleton className="mb-2 w-20" />
        <Skeleton className="w-24" />
      </div>
    </div>

    <div className="bg-border-secondary h-px" />

    <Skeleton /* count={3} */ />

    <div className="bg-border-background -mb-2 h-px" />
    <div className="flex justify-between">
      <Skeleton className="w-32" />
      <Skeleton /* count={2} */ className="w-32" />
    </div>
  </div>
)

export default SkeletonThread
