function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export default function updateDeep<T>(original: T | undefined, patch: Partial<T> | undefined): T {
  // If original is undefined, patch should be the full data
  if (original === undefined) {
    return patch as T
  }

  // If patch is undefined, return original (no change).
  if (patch === undefined) {
    return original
  }

  // If both are plain objects, merge keys recursively.
  if (isObject(original) && isObject(patch)) {
    const result: Record<string, unknown> = { ...original }

    for (const [key, val] of Object.entries(patch)) {
      result[key] = updateDeep(original[key], val as Partial<unknown>)
    }

    return result as T
  }

  // Fallback: patch is defined and not an object/array merge scenario -> replace.
  return patch as T
}
