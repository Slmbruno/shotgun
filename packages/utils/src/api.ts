import { toast } from "sonner"

export interface ApiError {
  error: string
  error_type: string | null
}

export interface ExecutionApiError {
  detail: {
    code: string
    is_success: boolean
    detail: string
  }
}

const handleApiResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const errorData = (await res.json()) as ApiError

    toast.error(errorData.error)
    throw new Error(errorData.error)
  }

  return (await res.json()) as T
}

export default handleApiResponse

export const handleExecutionApiResponse = async <T>(res: Response): Promise<T> => {
  if (!res.ok) {
    const errorData = (await res.json()) as ExecutionApiError

    // toast.error(errorData.detail.code)
    throw new Error(errorData.detail.code)
  }

  return (await res.json()) as T
}
