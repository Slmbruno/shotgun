import handleApiResponse from "@shotgun/utils/api"

export interface UserStorageItem {
  key: string
  data: string
}

export interface UserStorageResponse {
  success: boolean
}

const getHeaders = (authToken: string | null) => ({
  "Content-Type": "application/json",
  ...(authToken && { Authorization: `Bearer ${authToken}` }),
})

export const getAllUserStorage = async (
  baseUrl: string,
  authToken: string | null
): Promise<UserStorageItem[]> => {
  const url = new URL(`${baseUrl}/user-storage`)

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: getHeaders(authToken),
  })

  return handleApiResponse<UserStorageItem[]>(res)
}

export const getUserStorageByKey = async (
  baseUrl: string,
  authToken: string | null,
  key: string
) => {
  const url = new URL(`${baseUrl}/user-storage/${encodeURIComponent(key)}`)

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: getHeaders(authToken),
  })

  return res.json() as Promise<UserStorageItem>
}

export const createOrUpdateUserStorage = async (
  baseUrl: string,
  authToken: string | null,
  key: string,
  data: string
): Promise<UserStorageResponse> => {
  const url = new URL(`${baseUrl}/user-storage`)

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: getHeaders(authToken),
    body: JSON.stringify({ key, data }),
  })

  return handleApiResponse<UserStorageResponse>(res)
}

export const deleteUserStorage = async (
  baseUrl: string,
  authToken: string | null,
  key: string
): Promise<UserStorageResponse> => {
  const url = new URL(`${baseUrl}/user-storage/${encodeURIComponent(key)}`)

  const res = await fetch(url.toString(), {
    method: "DELETE",
    headers: getHeaders(authToken),
  })

  return handleApiResponse<UserStorageResponse>(res)
}
