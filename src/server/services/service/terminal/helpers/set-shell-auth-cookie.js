import { config } from '#config/config.js'
import { registerSignedCookie } from '#server/common/helpers/auth/signed-cookie.js'

// Must match COOKIE_NAME in cdp-webshell-proxy src/user_auth.py
export const shellAuthCookieName = 'cdpShellAuth'

export function registerShellAuthCookie(server) {
  registerSignedCookie(
    server,
    shellAuthCookieName,
    config.get('shellAuthCookie')
  )
}
