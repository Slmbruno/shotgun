import { toast } from 'sonner'

export interface ApiError {
  error: string
  error_type: string | null
}

const handleApiResponse = async (res: Response) => {
  if (!res.ok) {
    const errorData: ApiError = await res.json()

    toast.error(errorData.error)
    console.log('errorData', errorData)
    throw new Error(errorData.error)
  }
  const data = await res.json()
  console.log('resData', data)
  return data
}

export default handleApiResponse
