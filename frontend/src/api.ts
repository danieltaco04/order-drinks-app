import axios from "axios"

const TOKEN_KEY = "bartenderToken"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "http://localhost:8000",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const errorStatus = (error: unknown) =>
  axios.isAxiosError(error) ? error.response?.status : undefined

export const errorDetail = (error: unknown) => {
  if (!axios.isAxiosError(error)) return undefined
  const detail = error.response?.data?.detail
  return typeof detail === "string" ? detail : undefined
}
