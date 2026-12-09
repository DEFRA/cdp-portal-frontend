import {
  initialiseServer,
  mockAuthAndRenderUrl,
  mockFetchCdpTeamsCall
} from '#test-helpers/common-page-rendering.js'
import { statusCodes } from '@defra/cdp-validation-kit'
import { getDependencyDependents } from '../DependencyService.js'
import { getEntityTags } from '../FilterService.js'
import { fetchEntities } from '#server/common/helpers/fetch/fetch-entities.js'

vi.mock('#server/common/helpers/auth/get-user-session.js')
vi.mock('#server/teams/helpers/fetch/fetch-cdp-teams.js')
vi.mock('#server/common/helpers/fetch/fetch-entities.js')
vi.mock('../DependencyService.js')
vi.mock('../FilterService.js')

mockFetchCdpTeamsCall()
getDependencyDependents.mockResolvedValue({
  results: [],
  meta: { total: 0, totalPages: 1 }
})
getEntityTags.mockResolvedValue([])
fetchEntities.mockResolvedValue([])

describe('Dependency explorer page', () => {
  let server

  beforeAll(async () => {
    server = await initialiseServer()
  })

  afterAll(async () => {
    await server.stop({ timeout: 0 })
  })

  test('page renders for logged in admin user', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer',
      isAdmin: true,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toMatchFile()
  })

  test('page renders for logged in tenant', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toMatchFile()
  })

  test('page renders for logged in service owner tenant', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer',
      isAdmin: false,
      isTenant: true,
      teamScope: 'mock-team-id'
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toMatchFile()
  })

  test('shows the known vulnerability it was opened from', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl:
        '/dependency-explorer/npm:govuk-prototype-kit?versionEnd=13.20.6&tag=latest&vulnerability=govuk-prototype-kit-13',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toContain(
      'Upgrade to 13.20.7 (or a later 13.x), or to 14.0.5 or later, before deploying.'
    )
    expect(result).toContain('data-testid="app-back-to-vulnerabilities"')
  })

  test('ignores an unknown vulnerability', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer/npm:debug?vulnerability=unknown',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).not.toContain('data-testid="app-back-to-vulnerabilities"')
  })

  test('ignores a known vulnerability for a different dependency', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer/npm:lodash?vulnerability=debug-4-4-2',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).not.toContain('data-testid="app-back-to-vulnerabilities"')
  })

  test('keeps a scoped dependency name in one path segment for filters', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer/npm%3A%40hapi%2Fhapi',
      isAdmin: false,
      isTenant: true
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(getDependencyDependents).toHaveBeenCalledWith(
      'npm',
      '@hapi/hapi',
      expect.anything()
    )
    expect(result).toContain(
      'action="/dependency-explorer/npm%3A%40hapi%2Fhapi"'
    )
  })

  test('page renders for logged out user', async () => {
    const { result, statusCode } = await mockAuthAndRenderUrl(server, {
      targetUrl: '/dependency-explorer',
      isAdmin: false,
      isTenant: false
    })

    expect(statusCode).toBe(statusCodes.ok)
    expect(result).toMatchFile()
  })
})
