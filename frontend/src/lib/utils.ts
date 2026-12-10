export { cn } from "cn"

export const GST_NUMBER_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
export const PHONE_REGEX = /^[6-9][0-9]{9}$/
export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/

export const getUserInitials = (
  user?: {
    firstName?: string | null
    lastName?: string | null
    email?: string | null
  } | null,
): string => {
  const first = user?.firstName?.trim() ?? ""
  const last = user?.lastName?.trim() ?? ""
  const initials = `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
  if (initials) return initials
  return user?.email?.split("@")[0]?.slice(0, 2).toUpperCase() || "U"
}

export interface ApiErrorBody {
  success?: boolean
  message?: string
  [key: string]: unknown
}

export interface NormalizedApiError {
  response?: {
    status?: number
    data?: ApiErrorBody
  }
  message?: string
  code?: string
}

export const getErrorResponse = (error: unknown): ApiErrorBody | undefined => {
  const err = error as NormalizedApiError
  return err?.response?.data
}

export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (typeof error === "string") return error
  if (error instanceof Error && error.message) return error.message
  const err = error as NormalizedApiError
  return err?.response?.data?.message ?? err?.message ?? fallback
}
