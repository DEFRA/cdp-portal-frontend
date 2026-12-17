import { signCookieClaims } from '#server/common/helpers/auth/signed-cookie.js'

export function signReportAuthCookie({
  oid,
  environment,
  suite,
  runId,
  ...options
}) {
  return signCookieClaims({
    claims: { oid, env: environment, suite, runId },
    ...options
  })
}
