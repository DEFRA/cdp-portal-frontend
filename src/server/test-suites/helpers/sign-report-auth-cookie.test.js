import { signReportAuthCookie } from './sign-report-auth-cookie.js'

// Same vector as cdp-test-reports src/common/helpers/auth/verify-report-auth-cookie.test.js
const contractToken =
  'eyJvaWQiOiJ1c2VyLTEiLCJlbnYiOiJpbmZyYS1kZXYiLCJzdWl0ZSI6ImNkcC1lbnYtdGVzdC1zdWl0ZSIsInJ1bklkIjoicnVuLTEiLCJleHAiOjE3MDAwMDM2MDB9.' +
  'LCZmintAt_-D-3346VJhVYsK4dvS8Guig-5JdWk-TyQ'

describe('#signReportAuthCookie', () => {
  test('Should sign the run claims so cdp-test-reports can verify them', () => {
    expect(
      signReportAuthCookie({
        oid: 'user-1',
        environment: 'infra-dev',
        suite: 'cdp-env-test-suite',
        runId: 'run-1',
        ttl: 60 * 60 * 1000,
        secret: 'test-secret',
        nowEpochSeconds: 1700000000
      })
    ).toBe(contractToken)
  })
})
