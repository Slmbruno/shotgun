import { toast } from 'sonner'

interface ApiError {
  error: string
  error_type: string | null
}

const handleApiResponse = async (res: Response) => {
  if (!res.ok) {
    const errorData: ApiError = await res.json()

    toast.error(errorData.error)

    throw new Error(errorData.error)
  }

  return res.json()
}

export default handleApiResponse
