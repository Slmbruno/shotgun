/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { toast } from "sonner"

export const copyClipboard = (text: string) => {
  // eslint-disable-next-line @typescript-eslint/prefer-optional-chain
  if (navigator && navigator?.clipboard) {
    void navigator.clipboard.writeText(text)
  } else {
    // Fallback for browsers that don't support the Clipboard API
    const textarea = document.createElement("textarea")
    textarea.value = text

    document.body.appendChild(textarea)
    textarea.select()

    try {
      document.execCommand("copy")
    } catch (err) {
      console.error("Fallback copy failed", err)
    }

    document.body.removeChild(textarea)
  }

  toast.success("Copied to your clipboard!")
}
