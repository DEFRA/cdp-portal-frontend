import { config } from '#config/config.js'

// Must match reportAuthCookieName in cdp-test-reports src/plugins/report-auth-cookie.js
export const reportAuthCookieName = 'cdpReportAuth'

/**
 * Registers the report auth cookie's definition once, at startup.
 * The value is signed by us, not encoded by hapi, so cdp-test-reports can verify it.
 * @param {import('@hapi/hapi').Server} server
 */
export function registerReportAuthCookie(server) {
  const { domain, isSecure } = config.get('testReportsAuthCookie')

  server.state(reportAuthCookieName, {
    domain: domain ?? undefined,
    isSecure,
    isHttpOnly: true,
    isSameSite: 'Lax',
    encoding: 'none',
    clearInvalid: true,
    strictHeader: true
  })
}
