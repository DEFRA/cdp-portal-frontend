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
      'href="/dependency-explorer/npm:govuk-prototype-kit?versionEnd=13.18.0&amp;tag=latest&amp;vulnerability=govuk-prototype-kit-13-18-0"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/npm:debug?versionStart=4.4.2&amp;versionEnd=4.4.2&amp;vulnerability=debug-4-4-2"'
    )
    expect(result).toContain(
      'href="/dependency-explorer/binary:node?versionBelow=22.0.0&amp;environment=prod&amp;vulnerability=node-out-of-lts"'
    )
  })
})
