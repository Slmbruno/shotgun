import { toast } from 'sonner'

export interface ApiError {
  error: string
  error_type: string | null
}

const handleApiResponse = async (res: Response) => {
  if (!res.ok) {
    const errorData: ApiError = await res.json()

    toast.error(errorData.error)

    throw new Error(errorData.error)
  }

  return await res.json()
}

export default handleApiResponse
