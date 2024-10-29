import React from "react"
import Link from "next/link"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../components/ui/Breadcrumb"

import { cn } from "../../../utils"
import { CreateProposalDialog } from "./Modals"

interface Props {
  children: React.ReactNode
  isRoot?: boolean
  previousPage?: string
  title: string
  onSubmitSuccess?: () => void
}

const Layout = ({ children, isRoot = false, title, onSubmitSuccess }: Props) => {
  return (
    <div className="mx-auto flex size-full flex-col gap-4 py-10" style={{ maxWidth: 1330 }}>
      {!isRoot && (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/proposals">Proposals</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      )}

      <div className="mb-8 flex w-full items-center justify-between gap-2 px-4 sm:gap-4 sm:px-0">
        {isRoot && <h1 className={cn("whitespace-nowrap text-2xl font-semibold")}>{title}</h1>}

        <div className="flex w-full justify-end gap-4">
          <CreateProposalDialog onSuccess={onSubmitSuccess} />
        </div>
      </div>

      {children}

      {/* {isMobile && (
        <div className="fixed right-5" style={{ bottom: BUTTON_BOTTOM_POSITION }}>
          <Button
            className="flex h-14 w-14 items-center justify-center !rounded-xl bg-opacity-90"
            disabled={!connectedWallet}
            onClick={handleSubmitClick}
          >
            <SubmitIcon className="size-6" />
          </Button>
        </div>
      )} */}
    </div>
  )
}

export default Layout
