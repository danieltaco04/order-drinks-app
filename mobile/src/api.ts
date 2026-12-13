import Constants from "expo-constants"
import * as SecureStore from "expo-secure-store"

/**
 * Backend address. In Expo Go this is the same computer that serves the app,
 * on port 8000. Set EXPO_PUBLIC_API_BASE in mobile/.env to override it.
 */
function resolveApiBase() {
  if (process.env.EXPO_PUBLIC_API_BASE) return process.env.EXPO_PUBLIC_API_BASE
  const host = Constants.expoConfig?.hostUri?.split(":")[0]
  return `http://${host || "localhost"}:8000`
}

export const API_BASE = resolveApiBase()

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

const TOKEN_KEY = "bartenderToken"
let token: string | null = null

export const tokenStore = {
  load: async () => (token = await SecureStore.getItemAsync(TOKEN_KEY)),
  set: async (value: string) => {
    token = value
    await SecureStore.setItemAsync(TOKEN_KEY, value)
  },
  clear: async () => {
    token = null
    await SecureStore.deleteItemAsync(TOKEN_KEY)
  },
}

export async function api<T = unknown>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10_000)
  let res: Response
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch {
    throw new ApiError(0, `Can't reach the server at ${API_BASE}`)
  } finally {
    clearTimeout(timeout)
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new ApiError(res.status, typeof data?.detail === "string" ? data.detail : `Request failed (${res.status})`)
  }
  return (res.status === 204 ? undefined : await res.json()) as T
}
