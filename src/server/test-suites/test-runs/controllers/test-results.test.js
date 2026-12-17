import { testResultsController } from './test-results.js'
import { fetchTestRun } from '../../helpers/fetch/fetch-test-run.js'
import { signReportAuthCookie } from '../../helpers/sign-report-auth-cookie.js'

vi.mock('../../helpers/fetch/fetch-test-run.js')
vi.mock('../../helpers/sign-report-auth-cookie.js')

describe('#testResultsController', () => {
  const state = vi.fn()
  const view = vi.fn(() => ({ state }))

  const renderPage = (params) =>
    testResultsController.handler(
      { params, auth: { credentials: { id: 'user-1' } } },
      { view }
    )

  beforeEach(() => {
    signReportAuthCookie.mockReturnValue('signed.value')
  })

  test('Should require a logged in user', () => {
    expect(testResultsController.options.auth).toEqual({ mode: 'required' })
  })

  test('Should point the report iframe at cdp-test-reports', async () => {
    fetchTestRun.mockResolvedValue({ failureReasons: [] })

    await renderPage({
      environment: 'infra-dev',
      tag: '0.11.0',
      serviceId: 'cdp-env-test-suite',
      runId: 'be67f2c5-5629-42a4-92d6-b123e8df617a',
      assetPath: 'index.html'
    })

    expect(view).toHaveBeenCalledWith(
      'test-suites/views/test-results',
      expect.objectContaining({
        reportUrl:
          'http://cdp.127.0.0.1.sslip.io:3002/infra-dev/cdp-env-test-suite/be67f2c5-5629-42a4-92d6-b123e8df617a/index.html'
      })
    )
  })

  test('Should set a signed auth cookie for this run only', async () => {
    fetchTestRun.mockResolvedValue({ failureReasons: [] })

    await renderPage({
      environment: 'infra-dev',
      tag: '0.11.0',
      serviceId: 'cdp-env-test-suite',
      runId: 'be67f2c5-5629-42a4-92d6-b123e8df617a',
      assetPath: 'index.html'
    })

    expect(signReportAuthCookie).toHaveBeenCalledWith(
      expect.objectContaining({
        oid: 'user-1',
        environment: 'infra-dev',
        suite: 'cdp-env-test-suite',
        runId: 'be67f2c5-5629-42a4-92d6-b123e8df617a',
        ttl: 60 * 60 * 1000
      })
    )
    expect(state).toHaveBeenCalledWith('cdpReportAuth', 'signed.value', {
      path: '/infra-dev/cdp-env-test-suite/be67f2c5-5629-42a4-92d6-b123e8df617a/',
      ttl: 60 * 60 * 1000
    })
  })

  test('Should encode each path segment of the report url', async () => {
    fetchTestRun.mockResolvedValue(null)

    await renderPage({
      environment: 'infra-dev',
      tag: '0.11.0',
      serviceId: 'cdp-env-test-suite',
      runId: 'run-1',
      assetPath: 'data/my report?.html'
    })

    expect(view).toHaveBeenCalledWith(
      'test-suites/views/test-results',
      expect.objectContaining({
        reportUrl:
          'http://cdp.127.0.0.1.sslip.io:3002/infra-dev/cdp-env-test-suite/run-1/data/my%20report%3F.html',
        failureReasons: []
      })
    )
  })
})
