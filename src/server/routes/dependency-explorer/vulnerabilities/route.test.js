import {
  initialiseServer,
  mockAuthAndRenderUrl
} from '#test-helpers/common-page-rendering.js'
import { statusCodes } from '@defra/cdp-validation-kit'

vi.mock('#server/common/helpers/auth/get-user-session.js')

describe('Known vulnerabilities page', () => {
  let server

  beforeAll(async () => {
    server = await initialiseServer()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  test('page renders for logged in tenant', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer/vulnerabilities',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toMatchFile()
  })

  test('links to Dependency Explorer with the filters set', async () => {
    const { result } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer/vulnerabilities',
      isAdmin: false,
      isTenant: true
    })

    expect(result).toContain(
      'href="/dependency-explorer/npm%3Agovuk-prototype-kit?versionEnd=13.20.6&amp;tag=latest&amp;vulnerability=govuk-prototype-kit-13"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/npm%3Agovuk-prototype-kit?versionStart=14.0.0&amp;versionEnd=14.0.4&amp;tag=latest&amp;vulnerability=govuk-prototype-kit-14"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/binary%3Anode?versionStart=23.0.0&amp;versionEnd=23.11.1&amp;environment=prod&amp;vulnerability=node-23"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/npm%3Aaxios?versionStart=1.14.1&amp;versionEnd=1.14.1&amp;vulnerability=axios-1-14-1"'
    )
  })
})
