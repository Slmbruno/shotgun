export interface ApiError {
  error: string
  error_type: string | null
}

const handleApiResponse = async (res: Response) => {
  if (!res.ok) {
    const errorData: ApiError = await res.json()

    throw new Error(errorData.error)
  }

  return await res.json()
}

export default handleApiResponse
