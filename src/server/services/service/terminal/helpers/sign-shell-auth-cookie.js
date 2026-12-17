import { signCookieClaims } from '#server/common/helpers/auth/signed-cookie.js'

export function signShellAuthCookie({ oid, token, ...options }) {
  return signCookieClaims({ claims: { oid, token }, ...options })
}
