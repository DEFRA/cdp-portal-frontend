import { stripHtml } from '#test-helpers/strip-html.js'

import { getAnnouncements } from './announcements.js'
import { config } from '../../config.js'
import { userSessionFixture } from '../../../__fixtures__/user-session.js'
import { fetchActiveBreakGlass } from '#server/admin/permissions/helpers/fetchers.js'
import { isFeatureToggleActive } from '#server/admin/features/helpers/fetch-feature-toggles.js'
import { isServiceNowDown } from '#server/deployments/helpers/fetch/fetch-servicenow-status.js'
import {
  activeBreakGlassFixture,
  activeTeamBreakGlassFixture,
  activeUserBreakGlassFixture
} from '../../../__fixtures__/active-break-glass.js'

const supportChannel = config.get('supportChannel')

vi.mock('../../../server/admin/permissions/helpers/fetchers.js')
vi.mock('../../../server/admin/features/helpers/fetch-feature-toggles.js')
vi.mock('../../../server/deployments/helpers/fetch/fetch-servicenow-status.js')

const registrationAnnouncement = (userSession) =>
  `You are not registered on the CDP Portal with the email <em>${userSessionFixture.email}</em>. If you have previously registered on CDP are you logging in with the correct email? If you have not yet registered, contact the Platform team on Slack <a class="app-link app-link--underline" href="https://defra-digital-team.slack.com/archives/C05UJ3SE5C6" rel="noopener noreferrer">#cdp-support</a> to register`

const oldIeAnnouncement = `You are using an unsupported browser Internet Explorer. This application will not work as intended in this browser. Use an evergreen browser. If you require further help contact the Platform team via Slack <a class="app-link" href="${supportChannel}" rel="noopener noreferrer">#cdp-support</a>`

const mockRequest = {
  routeLookup: vi.fn().mockReturnValue('/teams/1234')
}

describe('#getAnnouncements', () => {
  beforeAll(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2025-09-03'))
  })

  afterAll(() => {
    vi.useRealTimers()
  })

  test('Should return no announcements for authenticated admin user', async () => {
    const userSession = { isAuthenticated: true, isAdmin: true }
    const announcements = await getAnnouncements({
      request: {},
      userSession,
      isInternetExplorer: false
    })

    expect(announcements).toEqual([])
  })

  test('Should return no announcements for authenticated tenant user', async () => {
    const userSession = { isAuthenticated: true, isTenant: true }
    const announcements = await getAnnouncements({
      request: {},
      userSession,
      isInternetExplorer: false
    })

    expect(announcements).toEqual([])
  })

  test('Should return unRegisteredUser announcement for authenticated non-admin, non-tenant user', async () => {
    fetchActiveBreakGlass.mockResolvedValue(activeBreakGlassFixture)

    const announcements = await getAnnouncements({
      request: mockRequest,
      userSession: {
        ...userSessionFixture,
        authenticated: true,
        isAdmin: false,
        isTenant: false
      },
      isInternetExplorer: false
    })

    expect(announcements).toHaveLength(2)
    expect(announcements.at(0)).toEqual({
      html: registrationAnnouncement(userSessionFixture)
    })
    expect(announcements.at(1)).toEqual({
      html: expect.any(String)
    })
    expect(stripHtml(announcements.at(1).html)).toContain(
      'You have active break glass for the Platform team. From 3rd Sep 2025 at 10:10:09 until 3rd Sep 2025 at 12:10:09'
    )
  })

  test('Should return no unRegisteredUser announcement for disabled user', async () => {
    const announcements = await getAnnouncements({
      request: {},
      userSession: {
        isAuthenticated: true,
        isAdmin: false,
        isTenant: false,
        isDisabled: true
      },
      isInternetExplorer: false
    })

    expect(announcements).toEqual([])
  })

  test('Should return isIe announcement for unauthenticated user using IE', async () => {
    const announcements = await getAnnouncements({
      userSession: null,
      isInternetExplorer: true
    })

    expect(announcements).toEqual([{ html: oldIeAnnouncement }])
  })

  test('Should return both announcements for authenticated non-admin, non-tenant user using IE', async () => {
    fetchActiveBreakGlass.mockResolvedValue(activeBreakGlassFixture)

    const announcements = await getAnnouncements({
      request: mockRequest,
      userSession: {
        ...userSessionFixture,
        authenticated: true,
        isAdmin: false,
        isTenant: false
      },
      isInternetExplorer: true
    })

    expect(announcements).toEqual([
      { html: registrationAnnouncement(userSessionFixture) },
      { html: oldIeAnnouncement },
      { html: expect.any(String) }
    ])

    expect(stripHtml(announcements.at(2).html)).toContain(
      'You have active break glass for the Platform team. From 3rd Sep 2025 at 10:10:09 until 3rd Sep 2025 at 12:10:09'
    )
  })

  test('Should return team and time based break glass', async () => {
    fetchActiveBreakGlass.mockResolvedValue(activeBreakGlassFixture)

    const announcements = await getAnnouncements({
      request: mockRequest,
      userSession: {
        ...userSessionFixture,
        authenticated: true,
        isAdmin: true,
        isTenant: false
      }
    })

    expect(announcements).toEqual([{ html: expect.any(String) }])

    expect(stripHtml(announcements.at(0).html)).toContain(
      'You have active break glass for the Platform team. From 3rd Sep 2025 at 10:10:09 until 3rd Sep 2025 at 12:10:0'
    )
  })

  test('Should return team based break glass', async () => {
    fetchActiveBreakGlass.mockResolvedValue(activeTeamBreakGlassFixture)

    const announcements = await getAnnouncements({
      request: mockRequest,
      userSession: {
        ...userSessionFixture,
        authenticated: true,
        isAdmin: true,
        isTenant: false
      }
    })

    expect(announcements).toEqual([{ html: expect.any(String) }])

    expect(stripHtml(announcements.at(0).html)).toContain(
      'You have active break glass for the Platform team'
    )
  })

  test('Should return user based break glass', async () => {
    fetchActiveBreakGlass.mockResolvedValue(activeUserBreakGlassFixture)

    const announcements = await getAnnouncements({
      request: mockRequest,
      userSession: {
        ...userSessionFixture,
        authenticated: true,
        isAdmin: true,
        isTenant: false
      }
    })

    expect(announcements).toEqual([{ html: expect.any(String) }])

    expect(stripHtml(announcements.at(0).html)).toContain(
      'You have active break glass'
    )
  })

  test('Should return no announcements for unauthenticated user not using IE', async () => {
    const announcements = await getAnnouncements({
      request: {},
      userSession: null,
      isInternetExplorer: false
    })

    expect(announcements).toEqual([])
  })

  describe('ServiceNow down notice', () => {
    const notice = (announcements) =>
      announcements
        .map(({ html }) => stripHtml(html))
        .find((text) => text.startsWith('ServiceNow'))
    const listRoute = '/deployments/{environment}'
    const deploymentRoute = '/deployments/{environment}/{deploymentId}'

    test('Shows on infra-dev and prod deployment pages while the flag is on', async () => {
      isFeatureToggleActive.mockResolvedValue(true)

      for (const request of [
        { route: { path: listRoute }, params: { environment: 'prod' } },
        {
          route: { path: deploymentRoute },
          params: { environment: 'prod', deploymentId: '3c439dc3' }
        },
        { route: { path: listRoute }, params: { environment: 'infra-dev' } }
      ]) {
        const announcements = await getAnnouncements({
          request,
          userSession: null,
          isInternetExplorer: false
        })

        expect(notice(announcements)).toBe(
          "ServiceNow is having problems. Your CDP deployments are not affected, but their change requests may show Failed until it's fixed. Retrying may fail until then."
        )
      }
      expect(isFeatureToggleActive).toHaveBeenCalledWith('servicenow-down')
    })

    test('Shows when automatic detection is on and the backend says ServiceNow is down there', async () => {
      isFeatureToggleActive.mockImplementation(
        async (id) => id === 'servicenow-auto-detection'
      )
      isServiceNowDown.mockResolvedValue(true)

      const announcements = await getAnnouncements({
        request: {
          route: { path: listRoute },
          params: { environment: 'prod' }
        },
        userSession: null,
        isInternetExplorer: false
      })

      expect(notice(announcements)).toMatch(/^ServiceNow is having problems/)
      expect(isServiceNowDown).toHaveBeenCalledWith('prod')
    })

    test('Ignores the automatic check while it is not enabled', async () => {
      isFeatureToggleActive.mockResolvedValue(false)
      isServiceNowDown.mockClear()
      isServiceNowDown.mockResolvedValue(true)

      const announcements = await getAnnouncements({
        request: {
          route: { path: listRoute },
          params: { environment: 'prod' }
        },
        userSession: null,
        isInternetExplorer: false
      })

      expect(announcements).toEqual([])
      expect(isServiceNowDown).not.toHaveBeenCalled()
    })

    test('Hidden while the flag is off and ServiceNow is up', async () => {
      isFeatureToggleActive.mockResolvedValue(false)
      isServiceNowDown.mockResolvedValue(false)

      const announcements = await getAnnouncements({
        request: {
          route: { path: listRoute },
          params: { environment: 'prod' }
        },
        userSession: null,
        isInternetExplorer: false
      })

      expect(announcements).toEqual([])
    })

    test('Not looked up on other pages', async () => {
      isFeatureToggleActive.mockClear()
      isServiceNowDown.mockClear()

      for (const request of [
        { route: { path: listRoute }, params: { environment: 'dev' } },
        {
          route: {
            path: '/deployments/database-updates/{environment}/{migrationId}'
          },
          params: { environment: 'prod', migrationId: '1' }
        },
        { route: { path: '/services' }, params: {} }
      ]) {
        await getAnnouncements({
          request,
          userSession: null,
          isInternetExplorer: false
        })
      }

      expect(isFeatureToggleActive).not.toHaveBeenCalled()
      expect(isServiceNowDown).not.toHaveBeenCalled()
    })
  })
})
