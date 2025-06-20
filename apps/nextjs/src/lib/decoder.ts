import { env } from "~/env"

function base64ToUint8Array(base64: string | undefined): Uint8Array {
  if (!base64) {
    throw new Error("Base64 is undefined")
  }

  const binaryString = atob(base64)
  const len = binaryString.length
  const bytes = new Uint8Array(len)

  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }

  return bytes
}

async function decryptAESGCM(
  ciphertext: Uint8Array,
  key: Uint8Array,
  nonce: Uint8Array,
  tag: Uint8Array
): Promise<string | null> {
  const algo: AesGcmParams = {
    name: "AES-GCM",
    iv: nonce,
    tagLength: 128,
  }
  const cryptoKey = await crypto.subtle.importKey("raw", key, algo, false, ["decrypt"])

  try {
    const decrypted = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: nonce,
        additionalData: new Uint8Array(),
        tagLength: 128,
      },
      cryptoKey,
      new Uint8Array([...ciphertext, ...tag]) // Concatenate ciphertext and tag
    )

    return new TextDecoder().decode(decrypted)
  } catch (e) {
    console.error("Decryption failed:", e)
    return null
  }
}

export async function decodeData(data: string): Promise<string | null> {
  const decodedFinal = atob(data)
  const parts = decodedFinal.split("|")
  const ciphertext_base64 = parts[0]
  const nonce_base64 = parts[1]
  const tag_base64 = parts[2]

  const key = base64ToUint8Array(env.NEXT_PUBLIC_FUN_KEY)
  const ciphertext = base64ToUint8Array(ciphertext_base64)
  const nonce = base64ToUint8Array(nonce_base64)
  const tag = base64ToUint8Array(tag_base64)

  return await decryptAESGCM(ciphertext, key, nonce, tag)
}
