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
      'href="/dependency-explorer/npm:govuk-prototype-kit?versionBelow=13.20.7&amp;tag=latest&amp;vulnerability=govuk-prototype-kit-13"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/npm:govuk-prototype-kit?versionStart=14.0.0&amp;versionBelow=14.0.5&amp;tag=latest&amp;vulnerability=govuk-prototype-kit-14"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/binary:node?versionStart=23.0.0&amp;versionBelow=24.0.0&amp;environment=prod&amp;vulnerability=node-23"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/npm:axios?versionStart=1.14.1&amp;versionEnd=1.14.1&amp;vulnerability=axios-1-14-1"'
    )
  })
})
