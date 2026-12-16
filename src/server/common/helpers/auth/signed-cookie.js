import { createHmac } from 'node:crypto'

function encode(value) {
  return Buffer.from(value).toString('base64url')
}

/**
 * Signs claims as `base64url(JSON).base64url(HMAC-SHA256)`, verified outside the portal
 * (cdp-webshell-proxy, cdp-test-reports), so hapi's own cookie encoding can't be used.
 */
export function signCookieClaims({
  claims,
  ttl,
  secret,
  nowEpochSeconds = Math.floor(Date.now() / 1000)
}) {
  // ttl is in milliseconds, exp is epoch seconds as the verifiers compare it to the current time
  const exp = nowEpochSeconds + Math.floor(ttl / 1000)
  const payload = encode(JSON.stringify({ ...claims, exp }))
  const signature = createHmac('sha256', secret)
    .update(payload)
    .digest('base64url')
  return `${payload}.${signature}`
}

/**
 * Registers a signed cookie's definition once, at startup.
 * @param {import('@hapi/hapi').Server} server
 * @param {string} name
 * @param {{ domain: string | null, isSecure: boolean }} options
 */
export function registerSignedCookie(server, name, { domain, isSecure }) {
  server.state(name, {
    domain: domain ?? undefined,
    isSecure,
    isHttpOnly: true,
    isSameSite: 'Lax',
    encoding: 'none',
    clearInvalid: true,
    strictHeader: true
  })
}
