import { createHmac } from 'node:crypto'

function encode(value) {
  return Buffer.from(value).toString('base64url')
}

export function signReportAuthCookie({
  oid,
  environment,
  suite,
  runId,
  ttl,
  secret,
  nowEpochSeconds = Math.floor(Date.now() / 1000)
}) {
  const exp = nowEpochSeconds + Math.floor(ttl / 1000)
  const payload = encode(
    JSON.stringify({ oid, env: environment, suite, runId, exp })
  )
  const signature = createHmac('sha256', secret)
    .update(payload)
    .digest('base64url')
  return `${payload}.${signature}`
}
