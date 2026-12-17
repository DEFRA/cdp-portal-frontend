import { config } from '#config/config.js'
import { registerSignedCookie } from '#server/common/helpers/auth/signed-cookie.js'

// Must match reportAuthCookieName in cdp-test-reports src/plugins/report-auth-cookie.js
export const reportAuthCookieName = 'cdpReportAuth'

export function registerReportAuthCookie(server) {
  registerSignedCookie(
    server,
    reportAuthCookieName,
    config.get('testReportsAuthCookie')
  )
}
